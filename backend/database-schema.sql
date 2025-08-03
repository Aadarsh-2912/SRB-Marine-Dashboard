-- Database schema for exam_results table
-- This table already exists in your NeonDB database

-- Table structure (for reference):
CREATE TABLE exam_results (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(20) NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  date_of_birth DATE NOT NULL,
  exam_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  marks_obtained INTEGER NOT NULL,
  total_marks INTEGER NOT NULL DEFAULT 20,
  percentage DECIMAL(5,2) NOT NULL,
  answers JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- Create indexes for better query performance (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_exam_results_student_id ON exam_results(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_student_name ON exam_results(student_name);
CREATE INDEX IF NOT EXISTS idx_exam_results_exam_date ON exam_results(exam_date);
CREATE INDEX IF NOT EXISTS idx_exam_results_percentage ON exam_results(percentage);

-- Sample data for testing (optional - only if you want to add test data)
-- INSERT INTO exam_results (student_id, student_name, phone_number, date_of_birth, marks_obtained, percentage, answers) VALUES
-- ('STU001', 'John Doe', '+1234567890', '1995-05-15', 17, 85.00, '{"q1": "A", "q2": "B", "q3": "C"}'),
-- ('STU002', 'Jane Smith', '+1234567891', '1998-03-20', 19, 95.00, '{"q1": "A", "q2": "A", "q3": "A"}'),
-- ('STU003', 'Bob Johnson', '+1234567892', '1992-11-10', 14, 70.00, '{"q1": "B", "q2": "C", "q3": "A"}'); 