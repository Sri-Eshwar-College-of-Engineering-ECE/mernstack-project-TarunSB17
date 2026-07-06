# AI Study Planner Backend

A Node.js/Express backend API for generating AI-powered study plans from PDF documents.

## Features

- PDF file upload and processing
- Text extraction from PDFs
- AI-powered 30-day study plan generation using Gemini
- MongoDB storage for study plans
- Progress tracking
- RESTful API endpoints

## Project Structure

```
ai-study-planner/
├── models/
│   └── Plan.js              # MongoDB model for study plans
├── routes/
│   ├── upload.js            # File upload routes
│   └── plan.js              # Study plan routes
├── services/
│   ├── pdfService.js        # PDF text extraction
│   └── aiService.js         # Gemini integration
├── uploads/                 # Uploaded PDF files
├── server.js                # Main server file
├── package.json             # Dependencies
├── .env                     # Environment variables
└── README.md               # Documentation
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
# Copy .env file and update with your credentials
cp .env.example .env
```

3. Update `.env` file:
```
MONGO_URI=mongodb://localhost:27017/ai-study-planner
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=5000
```

## Running the Application

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on port 5000 (or the port specified in `.env`).

## API Endpoints

### File Upload
- **POST** `/api/upload`
  - Upload PDF files
  - Returns file path for processing

### Study Plans
- **POST** `/api/plan`
  - Generate study plan from uploaded PDF
  - Request body: `{ "filePath": "path/to/pdf" }`

- **GET** `/api/plan`
  - Get all study plans

- **GET** `/api/plan/:id`
  - Get specific study plan

- **PUT** `/api/plan/:id/progress`
  - Update plan progress (0-100)
  - Request body: `{ "progress": 50 }`

- **DELETE** `/api/plan/:id`
  - Delete a study plan

### Health Check
- **GET** `/health`
  - Server health status

## Usage Example

1. Upload a PDF file:
```bash
curl -X POST -F "pdf=@your_file.pdf" http://localhost:5000/api/upload
```

2. Generate study plan:
```bash
curl -X POST -H "Content-Type: application/json" \
     -d '{"filePath":"uploads/pdf-1234567890.pdf"}' \
     http://localhost:5000/api/plan
```

3. Get study plan:
```bash
curl http://localhost:5000/api/plan/plan_id_here
```

## Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **multer** - File upload handling
- **pdf-parse** - PDF text extraction
- **@google/generative-ai** - Gemini API client
- **dotenv** - Environment variable management
- **cors** - Cross-origin resource sharing

## Error Handling

The API includes comprehensive error handling:
- File upload validation (PDF only, 10MB max)
- MongoDB connection errors
- Gemini API errors
- Input validation
- Global error handler

## Database Schema

### Plan Model
```javascript
{
  dailyPlan: [String],      // 30-day study plan array
  progress: Number,         // 0-100 progress percentage
  createdAt: Date,          // Creation timestamp
  updatedAt: Date           // Last update timestamp
}
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGO_URI` | MongoDB connection string | Yes |
| `GEMINI_API_KEY` | Gemini API key | Yes |
| `GEMINI_MODEL` | Gemini model name (default: gemini-2.5-flash) | No |
| `PORT` | Server port (default: 5000) | No |

## Development Notes

- The application uses async/await for asynchronous operations
- All routes include proper error handling and validation
- File uploads are stored in the `uploads/` directory
- PDF files are limited to 10MB in size
- Generated plans are exactly 30 days long
- Progress tracking ranges from 0-100%

## License

MIT License
