# Expense Tracker (MERN Stack)

A full-stack expense tracking application built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## Features

- User authentication (signup/login)
- Add, edit, and delete expenses
- Categorize expenses
- View expense history
- Dashboard with expense statistics
- Responsive design

## Tech Stack

- **Frontend**: React.js, Material-UI, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```bash
   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```
3. Create a `.env` file in the backend directory with the following variables:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```
4. Start the application:
   ```bash
   # Start backend server
   cd backend
   npm run dev

   # Start frontend server (in a new terminal)
   cd frontend
   npm start
   ```

## Project Structure

```
expense-tracker/
├── backend/           # Node.js/Express backend
├── frontend/          # React.js frontend
└── README.md         # Project documentation
``` 