import pool from '../config/database.js';
import dotenv from 'dotenv';
import { pathToFileURL } from 'url';

dotenv.config();

const DB_NAME = process.env.DB_NAME || 'guide_me_careers';

const initDatabase = async () => {
  try {
    console.log('🚀 Initializing database...');

    // Create database if it doesn't exist (schema-qualified to avoid relying on connection state)
    await pool.execute(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);

    // Create users table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        phone_number VARCHAR(20),
        role ENUM('student', 'admin') DEFAULT 'student',
        is_verified BOOLEAN DEFAULT FALSE,
        verification_code VARCHAR(6),
        verification_expires_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create assessments table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.assessments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('in_progress', 'completed', 'abandoned') DEFAULT 'in_progress',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP NULL,
        total_questions INT DEFAULT 0,
        answered_questions INT DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES ${DB_NAME}.users(id) ON DELETE CASCADE
      )
    `);

    // Create assessment_questions table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.assessment_questions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        question_text TEXT NOT NULL,
        question_type ENUM('multiple_choice', 'rating', 'text') NOT NULL,
        category VARCHAR(100) NOT NULL,
        options JSON,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create assessment_responses table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.assessment_responses (
        id INT PRIMARY KEY AUTO_INCREMENT,
        assessment_id INT NOT NULL,
        question_id INT NOT NULL,
        user_id INT NOT NULL,
        response_value TEXT NOT NULL,
        response_data JSON,
        answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (assessment_id) REFERENCES ${DB_NAME}.assessments(id) ON DELETE CASCADE,
        FOREIGN KEY (question_id) REFERENCES ${DB_NAME}.assessment_questions(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES ${DB_NAME}.users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_response (assessment_id, question_id, user_id)
      )
    `);

    // Create career_recommendations table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.career_recommendations (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        assessment_id INT NOT NULL,
        career_title VARCHAR(255) NOT NULL,
        career_description TEXT,
        match_percentage DECIMAL(5,2) NOT NULL,
        reasoning TEXT,
        skills_required JSON,
        education_requirements TEXT,
        salary_range VARCHAR(100),
        job_market_outlook VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES ${DB_NAME}.users(id) ON DELETE CASCADE,
        FOREIGN KEY (assessment_id) REFERENCES ${DB_NAME}.assessments(id) ON DELETE CASCADE
      )
    `);

    // Insert sample assessment questions
    await insertSampleQuestions();

    console.log('✅ Database initialized successfully!');
    console.log('📊 Tables created: users, assessments, assessment_questions, assessment_responses, career_recommendations');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  } finally {
    await pool.end();
  }
};

const insertSampleQuestions = async () => {
  const sampleQuestions = [
    {
      question_text: "What type of work environment do you prefer?",
      question_type: "multiple_choice",
      category: "work_environment",
      options: JSON.stringify([
        "Office setting with regular hours",
        "Remote work with flexible schedule",
        "Outdoor/field work",
        "Laboratory or research facility",
        "Creative studio or workshop"
      ])
    },
    {
      question_text: "How do you prefer to solve problems?",
      question_type: "multiple_choice",
      category: "problem_solving",
      options: JSON.stringify([
        "Analyze data and find logical solutions",
        "Collaborate with others to brainstorm",
        "Use creative and innovative approaches",
        "Follow established procedures and protocols",
        "Research and learn new methods"
      ])
    },
    {
      question_text: "Rate your interest in working with technology (1-5)",
      question_type: "rating",
      category: "technology_interest",
      options: JSON.stringify({ min: 1, max: 5, labels: ["Not interested", "Very interested"] })
    },
    {
      question_text: "What motivates you most in a job?",
      question_type: "multiple_choice",
      category: "motivation",
      options: JSON.stringify([
        "High salary and financial rewards",
        "Helping others and making a difference",
        "Creative freedom and self-expression",
        "Job security and stability",
        "Learning and personal growth"
      ])
    },
    {
      question_text: "How comfortable are you with public speaking?",
      question_type: "rating",
      category: "communication",
      options: JSON.stringify({ min: 1, max: 5, labels: ["Very uncomfortable", "Very comfortable"] })
    }
  ];

  for (const question of sampleQuestions) {
    await pool.execute(`
      INSERT IGNORE INTO ${DB_NAME}.assessment_questions (question_text, question_type, category, options)
      VALUES (?, ?, ?, ?)
    `, [question.question_text, question.question_type, question.category, question.options]);
  }

  console.log('📝 Sample assessment questions inserted');
};

// Run initialization if this file is executed directly
try {
  const invokedPath = process.argv[1];
  if (invokedPath) {
    const invokedUrl = pathToFileURL(invokedPath).href;
    if (invokedUrl === import.meta.url) {
      initDatabase();
    }
  }
} catch {
  // Fallback: try to run when invoked directly
  initDatabase();
}

export default initDatabase;
