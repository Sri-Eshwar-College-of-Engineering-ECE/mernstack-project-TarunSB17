const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Plan = require('../models/Plan');
const { extractText } = require('../services/pdfService');
const { generatePlan } = require('../services/aiService');

function formatDailyPlan(dailyPlan) {
  return dailyPlan.map((topics, index) => `Day ${index + 1}: ${topics}`);
}

function formatPlan(plan, includeUpdatedAt = true) {
  const formattedPlan = {
    planId: plan._id,
    dailyPlan: formatDailyPlan(plan.dailyPlan),
    days: plan.days,
    progress: plan.progress,
    createdAt: plan.createdAt
  };

  if (includeUpdatedAt) {
    formattedPlan.updatedAt = plan.updatedAt;
  }

  return formattedPlan;
}

// POST /plan - Generate and save study plan
router.post('/', async (req, res) => {
  try {
    const { filePath, days } = req.body;
    const planDays = Number(days);

    // Validate input
    if (!filePath) {
      return res.status(400).json({
        success: false,
        message: 'File path is required'
      });
    }

    if (!Number.isInteger(planDays) || planDays < 1 || planDays > 30) {
      return res.status(400).json({
        success: false,
        message: 'Days must be between 1 and 30'
      });
    }

    // Step 1: Extract text from PDF
    console.log('Extracting text from PDF...');
    const extractedText = await extractText(filePath);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No text could be extracted from the PDF'
      });
    }

    // Step 2: Generate AI plan
    console.log('Generating AI study plan...');
    const planArray = await generatePlan(extractedText, planDays);

    if (!planArray || planArray.length !== planDays) {
      return res.status(500).json({
        success: false,
        message: `Failed to generate valid ${planDays}-day study plan`
      });
    }

    // Step 3: Save plan to MongoDB
    console.log('Saving plan to database...');
    const newPlan = new Plan({
      dailyPlan: planArray,
      days: planDays,
      progress: 0
    });

    const savedPlan = await newPlan.save();

    res.status(201).json({
      success: true,
      message: 'Study plan generated and saved successfully',
      data: formatPlan(savedPlan, false)
    });

  } catch (error) {
    console.error('Plan generation error:', error);
    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
      success: false,
      message: statusCode === 503 ? error.message : 'Error generating study plan',
      error: error.message,
      code: error.code || 'PLAN_GENERATION_FAILED'
    });
  }
});

// GET /plan/:id - Get a specific study plan
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid study plan ID'
      });
    }

    const plan = await Plan.findById(id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    res.status(200).json({
      success: true,
      data: formatPlan(plan)
    });

  } catch (error) {
    console.error('Error fetching plan:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching study plan',
      error: error.message
    });
  }
});

// GET /plans - Get all study plans
router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: plans.map(plan => ({
        planId: plan._id,
        days: plan.days,
        progress: plan.progress,
        createdAt: plan.createdAt,
        updatedAt: plan.updatedAt,
        totalDays: plan.days || plan.dailyPlan.length
      }))
    });

  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching study plans',
      error: error.message
    });
  }
});

// PUT /plan/:id/progress - Update plan progress
router.put('/:id/progress', async (req, res) => {
  try {
    const { progress } = req.body;

    if (typeof progress !== 'number' || progress < 0 || progress > 100) {
      return res.status(400).json({
        success: false,
        message: 'Progress must be a number between 0 and 100'
      });
    }

    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      { progress: progress },
      { new: true, runValidators: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        planId: plan._id,
        progress: plan.progress,
        updatedAt: plan.updatedAt
      }
    });

  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating progress',
      error: error.message
    });
  }
});

// DELETE /plan/:id - Delete a study plan
router.delete('/:id', async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Study plan deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting plan:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting study plan',
      error: error.message
    });
  }
});

module.exports = router;
