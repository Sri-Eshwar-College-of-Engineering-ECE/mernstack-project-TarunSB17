require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory');
}

// Import routes  
const uploadRoutes = require('./routes/upload');
const planRoutes = require('./routes/plan');

// Initialize Express app
const app = express();

// Pretty-print JSON responses
app.set('json spaces', 2);

// Middleware
app.use(cors()); // Enable CORS
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log('Connected to MongoDB successfully');
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});

mongoose.connection.once("open", () => {
  console.log("Connected to DB:", mongoose.connection.name);
});

// Rout
app.use('/api/upload', uploadRoutes);
app.use('/api/plan', planRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'AI Study Planner API',
    version: '1.0.0',
    endpoints: {
      upload: 'POST /api/upload - Upload PDF file',
      generatePlan: 'POST /api/plan - Generate study plan',
      getPlan: 'GET /api/plan/:id - Get specific plan',
      getAllPlans: 'GET /api/plan - Get all plans',
      updateProgress: 'PUT /api/plan/:id/progress - Update progress',
      deletePlan: 'DELETE /api/plan/:id - Delete plan'
    }
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API documentation: http://localhost:${PORT}/`);
});

// Graceful shutdown

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await mongoose.connection.close();
  console.log('MongoDB connection closed');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await mongoose.connection.close();
  console.log('MongoDB connection closed');
  process.exit(0);
});
