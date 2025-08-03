-- Contacts Table Schema
-- This table stores contact form submissions

CREATE TABLE IF NOT EXISTS contacts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data for testing
INSERT INTO contacts (name, email, message) VALUES
  ('John Smith', 'john.smith@example.com', 'I have a question about the upcoming entrance examination schedule. Could you please provide more details about the registration process?'),
  ('Sarah Williams', 'sarah.williams@example.com', 'I\'m interested in applying for the Mathematics Teacher position. Could you please let me know if the position is still available?'),
  ('Michael Brown', 'michael.brown@example.com', 'My son\'s exam results seem to be incorrect. His student ID is STU045. Could you please check and update the records?'),
  ('Emily Davis', 'emily.davis@example.com', 'I would like to inquire about the school\'s admission process for the next academic year.'),
  ('David Wilson', 'david.wilson@example.com', 'Could you please provide information about the school\'s extracurricular activities and sports programs?');

-- Create an index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);

-- Create an index on created_at for faster date-based queries
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at); 