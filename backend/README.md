# Dashboard Backend API

This is the backend API for the SRB Marine Dashboard, built with Express.js and connected to NeonDB.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory:
```bash
cp env.example .env
```

3. Update the `.env` file with your NeonDB connection string:
```
DATABASE_URL=postgresql://username:password@hostname/database_name
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

4. Set up the database:
   - Run the SQL commands from `database-schema.sql` in your NeonDB database
   - This will create the `exam_results` table with sample data

5. Start the server:
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

## API Endpoints

### Health Check
- `GET /api/health` - Check if the server is running

### Exam Results
- `GET /api/exam-results` - Get all exam results
- `GET /api/exam-results/student/:studentId` - Get exam results by student ID
- `GET /api/exam-results/name/:studentName` - Get exam results by student name (partial match)
- `GET /api/exam-results/stats` - Get exam statistics
- `POST /api/exam-results` - Add new exam result
- `PUT /api/exam-results/:id` - Update exam result
- `DELETE /api/exam-results/:id` - Delete exam result

### Contacts
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/:id` - Get contact by ID
- `GET /api/contacts/stats` - Get contact statistics
- `POST /api/contacts` - Add new contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

### Vacancies
- `GET /api/vacancies` - Get all vacancies
- `GET /api/vacancies/:id` - Get vacancy by ID
- `GET /api/vacancies/stats` - Get vacancy statistics
- `POST /api/vacancies` - Add new vacancy
- `PUT /api/vacancies/:id` - Update vacancy
- `DELETE /api/vacancies/:id` - Delete vacancy

## Request/Response Examples

### Get All Exam Results
```bash
GET http://localhost:5000/api/exam-results
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "student_id": "STU001",
      "student_name": "John Doe",
      "phone_number": "+1234567890",
      "date_of_birth": "1995-05-15",
      "exam_date": "2024-01-15T10:00:00Z",
      "marks_obtained": 17,
      "total_marks": 20,
      "percentage": 85.00,
      "answers": {"q1": "A", "q2": "B", "q3": "C"},
      "created_at": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### Add New Exam Result
```bash
POST http://localhost:5000/api/exam-results
Content-Type: application/json

{
  "student_id": "STU005",
  "student_name": "Alice Brown",
  "phone_number": "+1234567893",
  "date_of_birth": "1997-08-12",
  "exam_date": "2024-01-20T10:00:00Z",
  "marks_obtained": 18,
  "total_marks": 20,
  "percentage": 90.00,
  "answers": {"q1": "A", "q2": "A", "q3": "B"}
}
```

### Get Exam Statistics
```bash
GET http://localhost:5000/api/exam-results/stats
```

Response:
```json
{
  "success": true,
  "data": {
    "total_exams": 5,
    "average_percentage": 87.8,
    "min_percentage": 70.0,
    "max_percentage": 95.5,
    "average_marks": 17.6,
    "min_marks": 14,
    "max_marks": 19,
    "passed_count": 4,
    "failed_count": 1,
    "unique_students": 4
  }
}
```

## Database Schema

The `exam_results` table has the following structure:

- `id` - Primary key (auto-increment)
- `student_id` - Student identifier (VARCHAR(20), foreign key to students table)
- `student_name` - Full name of the student
- `phone_number` - Student's phone number
- `date_of_birth` - Student's date of birth
- `exam_date` - Date and time when exam was taken
- `marks_obtained` - Marks scored by student (integer)
- `total_marks` - Total marks for the exam (default 20)
- `percentage` - Percentage score (decimal)
- `answers` - JSON object containing student's answers
- `created_at` - Timestamp when record was created

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information"
}
```

## CORS Configuration

The API is configured to accept requests from the frontend URL specified in the `FRONTEND_URL` environment variable (defaults to `http://localhost:5173`). 