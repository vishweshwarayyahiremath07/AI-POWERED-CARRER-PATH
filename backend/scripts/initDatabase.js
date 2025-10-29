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

    // Create ML training examples table (for collecting real user feedback)
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.ml_training_examples (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        assessment_id INT NOT NULL,
        feature_vector JSON NOT NULL,
        true_category VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES ${DB_NAME}.users(id) ON DELETE CASCADE,
        FOREIGN KEY (assessment_id) REFERENCES ${DB_NAME}.assessments(id) ON DELETE CASCADE,
        INDEX idx_category (true_category)
      )
    `);

    // Insert sample assessment questions
    await insertSampleQuestions();

    console.log('✅ Database initialized successfully!');
    console.log('📊 Tables created: users, assessments, assessment_questions, assessment_responses, career_recommendations, ml_training_examples');
    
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
    },
    // Personality-focused questions (10)
    {
      question_text: "I enjoy meeting new people and feel energized in social settings.",
      question_type: "multiple_choice",
      category: "personality_extroversion",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I keep my tasks well organized and follow schedules reliably.",
      question_type: "multiple_choice",
      category: "personality_conscientiousness",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I am curious and enjoy exploring new ideas and experiences.",
      question_type: "multiple_choice",
      category: "personality_openness",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I am cooperative and enjoy helping others succeed.",
      question_type: "multiple_choice",
      category: "personality_agreeableness",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I remain calm and resilient under pressure.",
      question_type: "multiple_choice",
      category: "personality_emotional_stability",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I naturally take charge and am comfortable leading a team.",
      question_type: "multiple_choice",
      category: "personality_leadership",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I prefer working collaboratively rather than alone.",
      question_type: "multiple_choice",
      category: "personality_teamwork",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I often generate original ideas and think outside the box.",
      question_type: "multiple_choice",
      category: "personality_creativity",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I keep going on tasks even when they are difficult or tedious.",
      question_type: "multiple_choice",
      category: "personality_persistence",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    {
      question_text: "I am comfortable taking calculated risks to achieve big goals.",
      question_type: "multiple_choice",
      category: "personality_risk_tolerance",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"])
    },
    // Additional personality questions (+10)
    {
      question_text: "I stay composed and think clearly during stressful situations.",
      question_type: "multiple_choice",
      category: "personality_stress_tolerance",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I adapt quickly when plans or priorities change.",
      question_type: "multiple_choice",
      category: "personality_adaptability",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I easily understand how others feel and respond with empathy.",
      question_type: "multiple_choice",
      category: "personality_empathy",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I make decisions confidently, even with limited information.",
      question_type: "multiple_choice",
      category: "personality_decision_making",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I pay attention to small details and maintain high accuracy.",
      question_type: "multiple_choice",
      category: "personality_detail_orientation",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I actively seek feedback and enjoy learning new skills.",
      question_type: "multiple_choice",
      category: "personality_learning_orientation",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I prefer having autonomy and taking ownership of my work.",
      question_type: "multiple_choice",
      category: "personality_autonomy",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I value honesty and do the right thing even when it’s hard.",
      question_type: "multiple_choice",
      category: "personality_integrity",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I can remain patient and persistent when results take time.",
      question_type: "multiple_choice",
      category: "personality_patience",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I set ambitious goals and am motivated to achieve them.",
      question_type: "multiple_choice",
      category: "personality_ambition",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    // Further personality items (+10)
    {
      question_text: "I plan ahead and create clear steps before starting work.",
      question_type: "multiple_choice",
      category: "personality_planning",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I bounce back quickly after setbacks or mistakes.",
      question_type: "multiple_choice",
      category: "personality_resilience",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I communicate ideas clearly and tailor my message to the audience.",
      question_type: "multiple_choice",
      category: "personality_communication_style",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I prefer quiet, focused work over frequent social interaction.",
      question_type: "multiple_choice",
      category: "personality_introversion",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I like breaking problems down logically and using data to decide.",
      question_type: "multiple_choice",
      category: "personality_analytical_thinking",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I constantly look for better ways to do things and innovate.",
      question_type: "multiple_choice",
      category: "personality_innovation_drive",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "Helping others and serving customers is personally rewarding to me.",
      question_type: "multiple_choice",
      category: "personality_service_orientation",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I naturally focus on the big picture more than small details.",
      question_type: "multiple_choice",
      category: "personality_big_picture",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I manage my time well and meet deadlines consistently.",
      question_type: "multiple_choice",
      category: "personality_time_management",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
    },
    {
      question_text: "I take initiative without waiting to be told what to do.",
      question_type: "multiple_choice",
      category: "personality_proactivity",
      options: JSON.stringify(["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]) 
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
