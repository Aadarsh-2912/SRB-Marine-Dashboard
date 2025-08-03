import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const sql = neon(process.env.DATABASE_URL);

async function setupDatabase() {
  try {
    console.log('🚀 Starting database setup...');
    
    // Create vacancies table
    console.log('📋 Creating vacancies table...');
    await sql`
      CREATE TABLE IF NOT EXISTS vacancies (
        id SERIAL PRIMARY KEY,
        role VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    console.log('✅ Vacancies table created successfully!');
    
    // Create indexes
    console.log('🔍 Creating indexes...');
    await sql`CREATE INDEX IF NOT EXISTS idx_vacancies_role ON vacancies(role)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_vacancies_title ON vacancies(title)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_vacancies_created_at ON vacancies(created_at)`;
    console.log('✅ Indexes created successfully!');
    
    // Check if sample data already exists
    const existingData = await sql`SELECT COUNT(*) as count FROM vacancies`;
    const count = existingData[0].count;
    
         if (count === 0) {
       console.log('📝 Inserting sample data...');
       await sql`
         INSERT INTO vacancies (role, title) VALUES
           ('Teacher', 'Mathematics Teacher'),
           ('Administrator', 'School Administrator'),
           ('Support Staff', 'IT Support Specialist'),
           ('Teacher', 'Science Teacher'),
           ('Support Staff', 'Librarian')
       `;
       console.log('✅ Sample data inserted successfully!');
    } else {
      console.log(`ℹ️  Sample data already exists (${count} records found)`);
    }
    
         // Verify the setup
     console.log('🔍 Verifying setup...');
     const verification = await sql`
       SELECT 
         COUNT(*) as total_vacancies,
         COUNT(DISTINCT role) as unique_roles
       FROM vacancies
     `;
     
     const stats = verification[0];
     console.log('📊 Database setup verification:');
     console.log(`   - Total vacancies: ${stats.total_vacancies}`);
     console.log(`   - Unique roles: ${stats.unique_roles}`);
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('💡 You can now restart your backend server and test the vacancies API.');
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

// Run the setup
setupDatabase(); 