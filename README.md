# SRB Marine Dashboard

A comprehensive dashboard application for SRB Marine with a React frontend and Node.js backend connected to NeonDB.

## Project Structure

```
Dashboard/
├── frontend/          # React + Vite frontend application
│   ├── src/          # React source code
│   ├── public/       # Static assets
│   ├── package.json  # Frontend dependencies
│   └── ...
├── backend/          # Node.js + Express backend API
│   ├── server.js     # Main server file
│   ├── package.json  # Backend dependencies
│   ├── database-schema.sql  # Database schema
│   └── ...
└── README.md         # This file
```

## Quick Start

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Update `.env` with your NeonDB connection string:
```
DATABASE_URL=postgresql://username:password@hostname/database_name
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

5. Set up the database by running the SQL commands from `database-schema.sql` in your NeonDB database.

6. Start the backend server:
```bash
node server.js
```

The backend will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Features

- **Exam Results Management**: View, add, edit, and delete exam results
- **Student Tracking**: Track exam results by student ID
- **Exam Type Filtering**: Filter results by exam type (Navigation, Safety, etc.)
- **Statistics Dashboard**: View exam statistics and performance metrics
- **Real-time Data**: Connected to NeonDB for real-time data updates

## API Documentation

The backend provides a RESTful API for exam results management. See the [backend README](./backend/README.md) for detailed API documentation.

## Database

The application uses NeonDB (PostgreSQL) with the following main table:
- `exam_results`: Stores exam results with student information, scores, and metadata

## Development

- **Frontend**: React 19 + Vite + Tailwind CSS
- **Backend**: Node.js + Express + NeonDB
- **Database**: PostgreSQL (NeonDB)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test both frontend and backend
5. Submit a pull request
