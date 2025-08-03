-- Vacancies Table Schema
-- This table stores job vacancies with roles and titles

CREATE TABLE IF NOT EXISTS vacancies (
  id SERIAL PRIMARY KEY,
  role VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  requirements TEXT,
  salary_range VARCHAR(100),
  location VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data for testing
INSERT INTO vacancies (role, title, description, requirements, salary_range, location) VALUES
  ('Teacher', 'Mathematics Teacher', 'We are looking for an experienced Mathematics teacher to join our faculty. The ideal candidate will have a passion for teaching and a strong background in mathematics education.', 'Bachelor\'s degree in Mathematics or related field, Teaching certification, 3+ years of teaching experience', '$45,000 - $60,000', 'Main Campus'),
  ('Administrator', 'School Administrator', 'Join our administrative team to help manage daily school operations and support our educational mission.', 'Master\'s degree in Education Administration, 5+ years of administrative experience, Strong leadership skills', '$55,000 - $75,000', 'Main Campus'),
  ('Support Staff', 'IT Support Specialist', 'Provide technical support and maintain our school\'s IT infrastructure and systems.', 'Associate\'s degree in IT or related field, 2+ years of IT support experience, Knowledge of educational software', '$35,000 - $50,000', 'Main Campus'),
  ('Teacher', 'Science Teacher', 'Inspire students with hands-on science experiments and innovative teaching methods.', 'Bachelor\'s degree in Science or Education, Teaching certification, Experience with laboratory safety', '$45,000 - $60,000', 'Main Campus'),
  ('Support Staff', 'Librarian', 'Manage our school library and promote literacy among students through engaging programs.', 'Master\'s degree in Library Science, Experience in educational settings, Strong organizational skills', '$40,000 - $55,000', 'Main Campus');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vacancies_role ON vacancies(role);
CREATE INDEX IF NOT EXISTS idx_vacancies_title ON vacancies(title);
CREATE INDEX IF NOT EXISTS idx_vacancies_is_active ON vacancies(is_active);
CREATE INDEX IF NOT EXISTS idx_vacancies_created_at ON vacancies(created_at); 