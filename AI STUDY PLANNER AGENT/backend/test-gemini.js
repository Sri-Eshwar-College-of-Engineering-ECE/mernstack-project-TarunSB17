const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

async function testGemini() {
  try {
    console.log('Testing Gemini API...');

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Missing GEMINI_API_KEY in .env");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash"
    });
    
    // Simple test
    const result = await model.generateContent("Hello, can you say 'Gemini is working!'?");
    const response = await result.response;
    const text = response.text();
    
    console.log('Gemini Response:', text);
    console.log('SUCCESS: Gemini API is working!');
    
  } catch (error) {
    console.error('ERROR:', error.message);
    console.error('Full error:', error);
  }
}

testGemini();
