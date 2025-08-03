import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Database connection
const sql = neon(process.env.DATABASE_URL);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Get all exam results
app.get('/api/exam-results', async (req, res) => {
  try {
    const results = await sql`
      SELECT 
        er.id,
        er.student_id,
        er.student_name,
        er.phone_number,
        er.date_of_birth,
        er.exam_date,
        er.marks_obtained,
        er.total_marks,
        er.percentage,
        er.answers,
        er.created_at
      FROM exam_results er
      ORDER BY er.created_at DESC
    `;
    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching exam results:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch exam results',
      details: error.message 
    });
  }
});

// Get exam statistics
app.get('/api/exam-results/stats', async (req, res) => {
  try {
    const stats = await sql`
      SELECT 
        COUNT(*) as total_exams,
        AVG(percentage) as average_percentage,
        MIN(percentage) as min_percentage,
        MAX(percentage) as max_percentage,
        AVG(marks_obtained) as average_marks,
        MIN(marks_obtained) as min_marks,
        MAX(marks_obtained) as max_marks,
        COUNT(CASE WHEN percentage >= 35 THEN 1 END) as passed_count,
        COUNT(CASE WHEN percentage < 35 THEN 1 END) as failed_count,
        COUNT(DISTINCT student_id) as unique_students
      FROM exam_results
    `;
    res.json({ success: true, data: stats[0] });
  } catch (error) {
    console.error('Error fetching exam statistics:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch exam statistics',
      details: error.message 
    });
  }
});

// Get exam results by student ID
app.get('/api/exam-results/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const results = await sql`
      SELECT 
        er.id,
        er.student_id,
        er.student_name,
        er.phone_number,
        er.date_of_birth,
        er.exam_date,
        er.marks_obtained,
        er.total_marks,
        er.percentage,
        er.answers,
        er.created_at
      FROM exam_results er
      WHERE er.student_id = ${studentId}
      ORDER BY er.created_at DESC
    `;
    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching exam results for student:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch exam results for student',
      details: error.message 
    });
  }
});

// Get exam results by student name
app.get('/api/exam-results/name/:studentName', async (req, res) => {
  try {
    const { studentName } = req.params;
    const results = await sql`
      SELECT 
        er.id,
        er.student_id,
        er.student_name,
        er.phone_number,
        er.date_of_birth,
        er.exam_date,
        er.marks_obtained,
        er.total_marks,
        er.percentage,
        er.answers,
        er.created_at
      FROM exam_results er
      WHERE LOWER(er.student_name) LIKE LOWER(${'%' + studentName + '%'})
      ORDER BY er.created_at DESC
    `;
    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching exam results by student name:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch exam results by student name',
      details: error.message 
    });
  }
});

// Get single exam result by ID
app.get('/api/exam-results/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const results = await sql`
      SELECT 
        er.id,
        er.student_id,
        er.student_name,
        er.phone_number,
        er.date_of_birth,
        er.exam_date,
        er.marks_obtained,
        er.total_marks,
        er.percentage,
        er.answers,
        er.created_at
      FROM exam_results er
      WHERE er.id = ${id}
    `;
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, error: 'Exam result not found' });
    }
    
    res.json({ success: true, data: results[0] });
  } catch (error) {
    console.error('Error fetching exam result by ID:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch exam result',
      details: error.message 
    });
  }
});

// Add new exam result
app.post('/api/exam-results', async (req, res) => {
  try {
    const { 
      student_id, 
      student_name, 
      phone_number, 
      date_of_birth, 
      exam_date, 
      marks_obtained, 
      total_marks, 
      percentage, 
      answers 
    } = req.body;
    
    const result = await sql`
      INSERT INTO exam_results (
        student_id, 
        student_name, 
        phone_number, 
        date_of_birth, 
        exam_date, 
        marks_obtained, 
        total_marks, 
        percentage, 
        answers
      )
      VALUES (
        ${student_id}, 
        ${student_name}, 
        ${phone_number}, 
        ${date_of_birth}, 
        ${exam_date || new Date()}, 
        ${marks_obtained}, 
        ${total_marks || 20}, 
        ${percentage}, 
        ${JSON.stringify(answers)}
      )
      RETURNING *
    `;
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error adding exam result:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to add exam result',
      details: error.message 
    });
  }
});

// Update exam result
app.put('/api/exam-results/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      student_id, 
      student_name, 
      phone_number, 
      date_of_birth, 
      exam_date, 
      marks_obtained, 
      total_marks, 
      percentage, 
      answers 
    } = req.body;
    
    const result = await sql`
      UPDATE exam_results 
      SET student_id = ${student_id}, 
          student_name = ${student_name}, 
          phone_number = ${phone_number}, 
          date_of_birth = ${date_of_birth}, 
          exam_date = ${exam_date}, 
          marks_obtained = ${marks_obtained}, 
          total_marks = ${total_marks}, 
          percentage = ${percentage}, 
          answers = ${JSON.stringify(answers)}
      WHERE id = ${id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Exam result not found' });
    }
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error updating exam result:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update exam result',
      details: error.message 
    });
  }
});

// Delete exam result
app.delete('/api/exam-results/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await sql`
      DELETE FROM exam_results 
      WHERE id = ${id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Exam result not found' });
    }
    
    res.json({ success: true, message: 'Exam result deleted successfully' });
  } catch (error) {
    console.error('Error deleting exam result:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete exam result',
      details: error.message 
    });
  }
});

// ===== CONTACT ROUTES =====

// Get all contacts
app.get('/api/contacts', async (req, res) => {
  try {
    const contacts = await sql`
      SELECT 
        id,
        name,
        email,
        message,
        created_at,
        updated_at
      FROM contacts
      ORDER BY created_at DESC
    `;
    res.json({ success: true, data: contacts });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch contacts',
      details: error.message 
    });
  }
});

// Get single contact by ID
app.get('/api/contacts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const contacts = await sql`
      SELECT 
        id,
        name,
        email,
        message,
        created_at,
        updated_at
      FROM contacts
      WHERE id = ${id}
    `;
    
    if (contacts.length === 0) {
      return res.status(404).json({ success: false, error: 'Contact not found' });
    }
    
    res.json({ success: true, data: contacts[0] });
  } catch (error) {
    console.error('Error fetching contact by ID:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch contact',
      details: error.message 
    });
  }
});

// Add new contact
app.post('/api/contacts', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    
    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, email, and message are required' 
      });
    }
    
    const result = await sql`
      INSERT INTO contacts (name, email, message)
      VALUES (${name}, ${email}, ${message})
      RETURNING *
    `;
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error adding contact:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to add contact',
      details: error.message 
    });
  }
});

// Update contact
app.put('/api/contacts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, message } = req.body;
    
    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, email, and message are required' 
      });
    }
    
    const result = await sql`
      UPDATE contacts 
      SET name = ${name}, 
          email = ${email}, 
          message = ${message},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Contact not found' });
    }
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update contact',
      details: error.message 
    });
  }
});

// Delete contact
app.delete('/api/contacts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await sql`
      DELETE FROM contacts 
      WHERE id = ${id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Contact not found' });
    }
    
    res.json({ success: true, message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete contact',
      details: error.message 
    });
  }
});

// Get contact statistics
app.get('/api/contacts/stats', async (req, res) => {
  try {
    const stats = await sql`
      SELECT 
        COUNT(*) as total_contacts,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as contacts_last_7_days,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as contacts_last_30_days,
        MIN(created_at) as first_contact_date,
        MAX(created_at) as latest_contact_date
      FROM contacts
    `;
    res.json({ success: true, data: stats[0] });
  } catch (error) {
    console.error('Error fetching contact statistics:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch contact statistics',
      details: error.message 
    });
  }
});

// ===== VACANCIES ROUTES =====

// Get all vacancies
app.get('/api/vacancies', async (req, res) => {
  try {
    const vacancies = await sql`
      SELECT 
        id,
        role,
        title,
        created_at,
        updated_at
      FROM vacancies
      ORDER BY created_at DESC
    `;
    res.json({ success: true, data: vacancies });
  } catch (error) {
    console.error('Error fetching vacancies:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch vacancies',
      details: error.message 
    });
  }
});

// Get vacancy statistics (MUST come before /:id route)
app.get('/api/vacancies/stats', async (req, res) => {
  try {
    const stats = await sql`
      SELECT 
        COUNT(*) as total_vacancies,
        COUNT(DISTINCT role) as unique_roles,
        MIN(created_at) as first_vacancy_date,
        MAX(created_at) as latest_vacancy_date
      FROM vacancies
    `;
    res.json({ success: true, data: stats[0] });
  } catch (error) {
    console.error('Error fetching vacancy statistics:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch vacancy statistics',
      details: error.message 
    });
  }
});

// Get single vacancy by ID
app.get('/api/vacancies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const vacancies = await sql`
      SELECT 
        id,
        role,
        title,
        created_at,
        updated_at
      FROM vacancies
      WHERE id = ${id}
    `;
    
    if (vacancies.length === 0) {
      return res.status(404).json({ success: false, error: 'Vacancy not found' });
    }
    
    res.json({ success: true, data: vacancies[0] });
  } catch (error) {
    console.error('Error fetching vacancy by ID:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch vacancy',
      details: error.message 
    });
  }
});

// Add new vacancy
app.post('/api/vacancies', async (req, res) => {
  try {
    const { role, title } = req.body;
    
    // Validate required fields
    if (!role || !title) {
      return res.status(400).json({ 
        success: false, 
        error: 'Role and title are required' 
      });
    }
    
    const result = await sql`
      INSERT INTO vacancies (role, title)
      VALUES (${role}, ${title})
      RETURNING *
    `;
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error adding vacancy:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to add vacancy',
      details: error.message 
    });
  }
});

// Update vacancy
app.put('/api/vacancies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { role, title } = req.body;
    
    // Validate required fields
    if (!role || !title) {
      return res.status(400).json({ 
        success: false, 
        error: 'Role and title are required' 
      });
    }
    
    const result = await sql`
      UPDATE vacancies 
      SET role = ${role}, 
          title = ${title},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Vacancy not found' });
    }
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error updating vacancy:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update vacancy',
      details: error.message 
    });
  }
});

// Delete vacancy
app.delete('/api/vacancies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await sql`
      DELETE FROM vacancies 
      WHERE id = ${id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, error: 'Vacancy not found' });
    }
    
    res.json({ success: true, message: 'Vacancy deleted successfully' });
  } catch (error) {
    console.error('Error deleting vacancy:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete vacancy',
      details: error.message 
    });
  }
});



// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Exam results API: http://localhost:${PORT}/api/exam-results`);
  console.log(`Contacts API: http://localhost:${PORT}/api/contacts`);
  console.log(`Vacancies API: http://localhost:${PORT}/api/vacancies`);
}); 