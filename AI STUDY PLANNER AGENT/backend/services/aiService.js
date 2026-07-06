const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
const primaryModelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const fallbackModelNames = (process.env.GEMINI_FALLBACK_MODELS || "gemini-2.5-flash-lite")
  .split(",")
  .map(model => model.trim())
  .filter(Boolean);
const modelNames = [...new Set([primaryModelName, ...fallbackModelNames])];
const maxRetries = parsePositiveInteger(process.env.GEMINI_RETRY_ATTEMPTS, 3);
const retryBaseDelayMs = parsePositiveInteger(process.env.GEMINI_RETRY_DELAY_MS, 1000);
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

async function generatePlan(text, days) {
  if (!genAI) {
    throw new StudyPlanGenerationError(
      "Gemini API key is missing. Please add GEMINI_API_KEY to your .env file.",
      500,
      "AI_SERVICE_NOT_CONFIGURED"
    );
  }

  if (!Number.isInteger(days) || days < 1 || days > 30) {
    throw new StudyPlanGenerationError("Days must be between 1 and 30", 400, "INVALID_DAYS");
  }

  // Keep the prompt comfortably below model limits and API payload size.
  const limitedText = text.substring(0, 5000);

  const prompt = `
Based on the following study material, create a ${days}-day study plan.

Study Material:
${limitedText}

Format STRICTLY like:
Day 1: ...
Day 2: ...
...
Day ${days}: ...
`;

  const aiText = await generateContentWithFallback(prompt);

  if (!aiText) {
    throw new StudyPlanGenerationError("Empty response from Gemini", 502, "AI_EMPTY_RESPONSE");
  }

  return parsePlanToArray(aiText, days);
}

async function generateContentWithFallback(prompt) {
  let lastError;

  for (const currentModelName of modelNames) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const model = genAI.getGenerativeModel({
          model: currentModelName
        });
        const result = await model.generateContent(prompt);
        const response = await result.response;

        if (currentModelName !== primaryModelName) {
          console.log(`Generated study plan with fallback model: ${currentModelName}`);
        }

        return response.text();
      } catch (error) {
        lastError = error;

        if (!isRetryableGeminiError(error)) {
          console.error(`Gemini error from ${currentModelName}:`, error);
          throw new StudyPlanGenerationError(
            "Failed to generate study plan with Gemini.",
            error.status || 502,
            "AI_GENERATION_FAILED"
          );
        }

        const isLastAttemptForModel = attempt === maxRetries;
        const isLastModel = currentModelName === modelNames[modelNames.length - 1];

        console.warn(
          `Gemini ${currentModelName} is temporarily unavailable ` +
          `(attempt ${attempt}/${maxRetries}, status ${error.status || "unknown"}).`
        );

        if (!isLastAttemptForModel) {
          await delay(getRetryDelayMs(attempt));
        } else if (!isLastModel) {
          console.warn(`Trying fallback Gemini model after ${currentModelName} failed.`);
        }
      }
    }
  }

  console.error("Gemini unavailable after retries:", lastError);
  throw new StudyPlanGenerationError(
    "Gemini is temporarily unavailable. Please try again in a few minutes.",
    503,
    "AI_SERVICE_UNAVAILABLE"
  );
}

function isRetryableGeminiError(error) {
  const retryableStatuses = new Set([429, 500, 502, 503, 504]);
  const message = `${error.message || ""} ${error.statusText || ""}`.toLowerCase();

  return retryableStatuses.has(error.status) ||
    message.includes("high demand") ||
    message.includes("overloaded") ||
    message.includes("temporarily unavailable") ||
    message.includes("service unavailable");
}

function getRetryDelayMs(attempt) {
  return retryBaseDelayMs * (2 ** (attempt - 1));
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function parsePositiveInteger(value, defaultValue) {
  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : defaultValue;
}

class StudyPlanGenerationError extends Error {
  constructor(message, statusCode = 500, code = "STUDY_PLAN_GENERATION_FAILED") {
    super(message);
    this.name = "StudyPlanGenerationError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function parsePlanToArray(planText, days) {
  const lines = planText.split("\n");
  const planArray = [];

  const dayRegex = /^Day\s*(\d+)[\:\-\.\)]\s*(.+)$/i;

  for (const line of lines) {
    const match = line.match(dayRegex);
    if (match) {
      const dayNumber = parseInt(match[1], 10);
      const task = match[2].trim();

      if (dayNumber >= 1 && dayNumber <= days) {
        planArray[dayNumber - 1] = task;
      }
    }
  }

  for (let i = 0; i < days; i++) {
    if (!planArray[i]) {
      planArray[i] = `Review concepts for Day ${i + 1}`;
    }
  }

  return planArray;
}

module.exports = {
  generatePlan
};
