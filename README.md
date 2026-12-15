# SRB Marine Dashboard

The internal **admin dashboard** for SRB Marine. Staff use it to review online-exam results, manage job vacancies, and read and manage messages from the website's contact form. It sits on top of the same NeonDB (PostgreSQL) database as the public [SRB-Marine](https://github.com/Aadarsh-2912/SRB-Marine) exam portal and website.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-3-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![Neon](https://img.shields.io/badge/NeonDB-Serverless_Postgres-00E599)

---

## Features

### Student exam results
- Table of every student's exam: ID, name, phone, date of birth, exam date, marks, percentage
- **Statistics** panel: total exams, average, min and max percentage, average marks, pass/fail counts (pass mark is 35%) and unique students
- **Search** by student ID or by name (partial, case-insensitive)
- **Add, edit and delete** result records

### Vacancies
- Create and manage job openings with role, title, description, requirements, salary range and location
- Active/inactive flag, so a role can be paused without deleting it
- Vacancy statistics endpoint and sample seed data (teachers, administrators, support staff)

### Contact messages
- Inbox of messages submitted through the website's contact form
- Live **search** across name, email and message, with a "showing X of Y" counter
- Add, edit and delete entries, plus contact statistics

### UI
- Sidebar navigation (Student Results, Vacancies, Contact Messages), Tailwind styling and fade/slide animations

## Architecture

```
React (Vite, :5173)  ──HTTP/JSON──▶  Express API (:5000)  ──@neondatabase/serverless──▶  NeonDB (Postgres)
```

The API uses NeonDB's **serverless driver** with tagged-template SQL (`sql\`SELECT ...\``), so every value is parameterised automatically.

## Tech stack

| Layer | Technology |
|-------|-----------|
| Front end | React 19, Vite, React Router 7, Tailwind CSS 3 |
| Back end | Node.js (ES modules), Express 4, CORS, dotenv |
| Database | NeonDB PostgreSQL via `@neondatabase/serverless` |

## Project structure

```
SRB-Marine-Dashboard/
├── backend/
│   ├── server.js                 # All routes: exam results, contacts, vacancies, health
│   ├── database-schema.sql       # exam_results table + sample data
│   ├── contacts-schema.sql       # contacts table
│   ├── vacancies-schema.sql      # vacancies table + sample data + indexes
│   ├── setup-database.js         # Script to create the schema
│   ├── setup-database.bat        # Windows helper for the same
│   └── README.md                 # Detailed API docs
└── frontend/
    └── src/
        ├── App.jsx               # Layout, sidebar, routes
        └── pages/
            ├── ExamResults.jsx
            ├── Vacancies.jsx
            └── Contact.jsx
```

## Getting started

### Prerequisites
- Node.js 18+
- A NeonDB project, using the **same database** as the SRB Marine exam portal so results appear here

### 1. Backend

```bash
git clone https://github.com/Aadarsh-2912/SRB-Marine-Dashboard.git
cd SRB-Marine-Dashboard/backend
npm install
# create backend/.env with the values from the table below (the repo has no env.example)
```

Create the tables, either by running the `.sql` files in the Neon SQL editor, or with the setup script:

```bash
node setup-database.js
```

Start the API:

```bash
npm run dev               # nodemon
# or
npm start
```

### 2. Frontend

```bash
cd ../frontend
npm install
npm run dev               # http://localhost:5173
```

## Environment variables

`backend/.env`:

| Variable | Example | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://user:pass@host/db` | NeonDB connection string |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Environment |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin |

## API reference

Base URL: `http://localhost:5000/api`. All responses are `{ success, data }` or `{ success: false, error, details }`.

### Health
| Method | Endpoint |
|--------|----------|
| GET | `/health` |

### Exam results
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/exam-results` | All results (newest first) |
| GET | `/exam-results/stats` | Aggregate statistics |
| GET | `/exam-results/student/:studentId` | By student ID |
| GET | `/exam-results/name/:studentName` | By name (partial match) |
| GET | `/exam-results/:id` | One result |
| POST | `/exam-results` | Create |
| PUT | `/exam-results/:id` | Update |
| DELETE | `/exam-results/:id` | Delete |

### Contacts
`GET /contacts`, `GET /contacts/stats`, `GET /contacts/:id`, `POST /contacts`, `PUT /contacts/:id`, `DELETE /contacts/:id`

### Vacancies
`GET /vacancies`, `GET /vacancies/stats`, `GET /vacancies/:id`, `POST /vacancies`, `PUT /vacancies/:id`, `DELETE /vacancies/:id`

### Example

```bash
curl -X POST http://localhost:5000/api/exam-results \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "20250001",
    "student_name": "Alice Brown",
    "phone_number": "+911234567890",
    "date_of_birth": "1997-08-12",
    "marks_obtained": 18,
    "total_marks": 20,
    "percentage": 90.00,
    "answers": {"1": "A", "2": "B"}
  }'
```

## Database

| Table | Purpose |
|-------|---------|
| `exam_results` | Marks, percentage, answer sheet (JSONB) and student details. `student_id` references `students` |
| `contacts` | Website contact-form submissions |
| `vacancies` | Job openings (`role`, `title`, `description`, `requirements`, `salary_range`, `location`, `is_active`) |

`exam_results` is written by the public exam portal. Because it has a foreign key to `students`, run the exam portal backend first so the `students` table exists.

## Roadmap

- [ ] **Add authentication.** Today every endpoint (including delete) is open to anyone who can reach the API. Add admin login with JWT or Neon Auth and protect all routes
- [ ] Move the hard-coded `http://localhost:5000/api` in the three pages to a `VITE_API_URL` variable
- [ ] Stop returning raw `error.message` as `details` in production
- [ ] Pagination and CSV export for results
- [ ] Mark contact messages as read/handled, and surface a public vacancies feed on the main website
- [ ] Docker Compose for one-command local setup

## License

Private project. All rights reserved.
