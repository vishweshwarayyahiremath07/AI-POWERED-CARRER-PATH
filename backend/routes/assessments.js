import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';
import { buildFeatureVector, predictCategoriesKnn, getDefaultTrainingData, getTrainingData, categoriesToRecommendations, callGeminiForRecommendations, getModelMetrics } from '../ml/recommender.js';
import { authenticateToken, requireVerified } from '../middleware/auth.js';

const router = express.Router();

// Get all assessment questions
router.get('/questions', authenticateToken, async (req, res) => {
  try {
    // Return at most 20 active questions to the client
    const [questions] = await pool.execute(
      'SELECT id, question_text, question_type, category, options FROM assessment_questions WHERE is_active = TRUE ORDER BY id LIMIT 20'
    );

    res.json({
      success: true,
      data: {
        questions: questions.map(q => ({
          ...q,
          options: JSON.parse(q.options)
        }))
      }
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get ML model performance metrics
router.get('/model/metrics', authenticateToken, async (req, res) => {
  try {
    const metrics = await getModelMetrics(pool);
    res.json({
      success: true,
      data: metrics,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get model metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate model metrics',
      error: error.message
    });
  }
});

// Start new assessment
router.post('/start', [authenticateToken, requireVerified], async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if user has an incomplete assessment
    const [existingAssessments] = await pool.execute(
      'SELECT id FROM assessments WHERE user_id = ? AND status = "in_progress"',
      [userId]
    );

    if (existingAssessments.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You already have an assessment in progress'
      });
    }

    // Get total questions count (cap at 20)
    const [questionCount] = await pool.execute(
      'SELECT LEAST(COUNT(*), 20) as total FROM assessment_questions WHERE is_active = TRUE'
    );

    // Create new assessment
    const [result] = await pool.execute(
      `INSERT INTO assessments (user_id, title, description, total_questions)
       VALUES (?, ?, ?, ?)`,
      [userId, 'Career Assessment', 'Comprehensive career guidance assessment', questionCount[0].total]
    );

    res.status(201).json({
      success: true,
      message: 'Assessment started successfully',
      data: {
        assessmentId: result.insertId,
        totalQuestions: questionCount[0].total
      }
    });

  } catch (error) {
    console.error('Start assessment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Submit assessment response
router.post('/:assessmentId/response', [
  authenticateToken,
  requireVerified,
  body('questionId').isInt().withMessage('Valid question ID required'),
  body('responseValue').notEmpty().withMessage('Response value required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { assessmentId } = req.params;
    const { questionId, responseValue, responseData } = req.body;
    const userId = req.user.id;

    // Verify assessment belongs to user
    const [assessments] = await pool.execute(
      'SELECT id, status FROM assessments WHERE id = ? AND user_id = ?',
      [assessmentId, userId]
    );

    if (assessments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Assessment not found'
      });
    }

    if (assessments[0].status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Assessment is not in progress'
      });
    }

    // Insert or update response
    await pool.execute(
      `INSERT INTO assessment_responses (assessment_id, question_id, user_id, response_value, response_data)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       response_value = VALUES(response_value),
       response_data = VALUES(response_data),
       answered_at = CURRENT_TIMESTAMP`,
      [assessmentId, questionId, userId, responseValue, JSON.stringify(responseData || {})]
    );

    // Update answered questions count
    const [responseCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM assessment_responses WHERE assessment_id = ?',
      [assessmentId]
    );

    await pool.execute(
      'UPDATE assessments SET answered_questions = ? WHERE id = ?',
      [responseCount[0].count, assessmentId]
    );

    res.json({
      success: true,
      message: 'Response saved successfully',
      data: {
        answeredQuestions: responseCount[0].count
      }
    });

  } catch (error) {
    console.error('Submit response error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Complete assessment
router.post('/:assessmentId/complete', [authenticateToken, requireVerified], async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const userId = req.user.id;

    // Verify assessment belongs to user
    const [assessments] = await pool.execute(
      'SELECT id, status, total_questions, answered_questions FROM assessments WHERE id = ? AND user_id = ?',
      [assessmentId, userId]
    );

    if (assessments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Assessment not found'
      });
    }

    const assessment = assessments[0];

    if (assessment.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Assessment is not in progress'
      });
    }

    // Check if all questions are answered
    if (assessment.answered_questions < assessment.total_questions) {
      return res.status(400).json({
        success: false,
        message: 'Please answer all questions before completing the assessment'
      });
    }

    // Update assessment status
    await pool.execute(
      'UPDATE assessments SET status = "completed", completed_at = CURRENT_TIMESTAMP WHERE id = ?',
      [assessmentId]
    );

      // Generate career recommendations (simplified algorithm)
      const recommendations = await generateCareerRecommendations(assessmentId, userId);

    // Save recommendations to database
    for (const rec of recommendations) {
      await pool.execute(
        `INSERT INTO career_recommendations 
         (user_id, assessment_id, career_title, career_description, match_percentage, 
          reasoning, skills_required, education_requirements, salary_range, job_market_outlook)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, assessmentId, rec.title, rec.description, rec.matchPercentage,
         rec.reasoning, JSON.stringify(rec.skills), rec.education, rec.salary, rec.outlook]
      );
    }

    res.json({
      success: true,
      message: 'Assessment completed successfully',
      data: {
        assessmentId,
        recommendations: recommendations.length
      }
    });

  } catch (error) {
    console.error('Complete assessment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get assessment results
router.get('/:assessmentId/results', [authenticateToken, requireVerified], async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const userId = req.user.id;

    // Verify assessment belongs to user
    const [assessments] = await pool.execute(
      'SELECT id, status, completed_at FROM assessments WHERE id = ? AND user_id = ?',
      [assessmentId, userId]
    );

    if (assessments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Assessment not found'
      });
    }

    if (assessments[0].status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Assessment not completed yet'
      });
    }

    // Get career recommendations
    const [recommendations] = await pool.execute(
      `SELECT career_title, career_description, match_percentage, reasoning, 
              skills_required, education_requirements, salary_range, job_market_outlook
       FROM career_recommendations 
       WHERE assessment_id = ? AND user_id = ?
       ORDER BY match_percentage DESC`,
      [assessmentId, userId]
    );

    res.json({
      success: true,
      data: {
        assessment: {
          id: assessmentId,
          completedAt: assessments[0].completed_at
        },
        recommendations: recommendations.map(rec => ({
          title: rec.career_title,
          description: rec.career_description,
          matchPercentage: rec.match_percentage,
          reasoning: rec.reasoning,
          skills: JSON.parse(rec.skills_required),
          education: rec.education_requirements,
          salary: rec.salary_range,
          outlook: rec.job_market_outlook
        }))
      }
    });

  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Submit user feedback on career category match (for ML training)
router.post('/:assessmentId/feedback', [
  authenticateToken,
  requireVerified,
  body('category').isIn(['technology', 'healthcare', 'business', 'creative', 'education']).withMessage('Valid category required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { assessmentId } = req.params;
    const { category } = req.body;
    const userId = req.user.id;

    // Verify assessment belongs to user and is completed
    const [assessments] = await pool.execute(
      'SELECT id, status FROM assessments WHERE id = ? AND user_id = ?',
      [assessmentId, userId]
    );

    if (assessments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Assessment not found'
      });
    }

    if (assessments[0].status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Assessment must be completed before providing feedback'
      });
    }

    // Get responses and build feature vector
    const [responses] = await pool.execute(
      `SELECT qr.response_value, q.category, q.question_type
       FROM assessment_responses qr
       JOIN assessment_questions q ON qr.question_id = q.id
       WHERE qr.assessment_id = ?`,
      [assessmentId]
    );

    const featureVector = buildFeatureVector(responses);

    // Store as training example
    await pool.execute(
      `INSERT INTO ml_training_examples (user_id, assessment_id, feature_vector, true_category)
       VALUES (?, ?, ?, ?)`,
      [userId, assessmentId, JSON.stringify(featureVector), category]
    );

    res.json({
      success: true,
      message: 'Feedback saved successfully. Thank you for helping improve our model!'
    });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user's assessment history
router.get('/history', [authenticateToken, requireVerified], async (req, res) => {
  try {
    const userId = req.user.id;

    const [assessments] = await pool.execute(
      `SELECT id, title, status, started_at, completed_at, total_questions, answered_questions
       FROM assessments 
       WHERE user_id = ?
       ORDER BY started_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        assessments
      }
    });

  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// ML-enhanced career recommendation algorithm with fallback to rule-based
const generateCareerRecommendations = async (assessmentId, userId) => {
  // Get all responses for this assessment
  const [responses] = await pool.execute(
    `SELECT qr.question_id, qr.response_value, qr.response_data, q.category, q.question_type
     FROM assessment_responses qr
     JOIN assessment_questions q ON qr.question_id = q.id
     WHERE qr.assessment_id = ?`,
    [assessmentId]
  );
  
  // Build feature vector and use k-NN predictions
  const featureVector = buildFeatureVector(responses);
  const trainingData = await getTrainingData(pool);
  const predictedCategories = predictCategoriesKnn(featureVector, trainingData, 3);

  const baseScores = {
    technology: featureVector[0] || 0,
    healthcare: featureVector[1] || 0,
    business: featureVector[2] || 0,
    creative: featureVector[3] || 0,
    education: featureVector[4] || 0
  };

  // Expanded career catalog with 10-15 careers across all categories
  const recommendations = [];
  const careerDatabase = {
    technology: [
      {
        title: 'Software Developer',
        description: 'Design and develop software applications and systems',
        skills: ['Programming', 'Problem Solving', 'Teamwork'],
        education: 'Bachelor\'s in Computer Science or related field',
        salary: '$70,000 - $120,000',
        outlook: 'Excellent growth prospects'
      },
      {
        title: 'Data Scientist',
        description: 'Analyze complex data to help organizations make decisions',
        skills: ['Statistics', 'Machine Learning', 'Python/R'],
        education: 'Master\'s in Data Science or related field',
        salary: '$80,000 - $140,000',
        outlook: 'Very high demand'
      },
      {
        title: 'Cybersecurity Analyst',
        description: 'Protect systems and networks from security threats',
        skills: ['Network Security', 'Threat Analysis', 'Scripting'],
        education: 'Bachelor\'s in Cybersecurity or IT',
        salary: '$75,000 - $130,000',
        outlook: 'Rapidly growing field'
      }
    ],
    healthcare: [
      {
        title: 'Registered Nurse',
        description: 'Provide patient care and support in healthcare settings',
        skills: ['Patient Care', 'Communication', 'Critical Thinking'],
        education: 'Bachelor\'s in Nursing (BSN)',
        salary: '$60,000 - $90,000',
        outlook: 'High demand, stable growth'
      },
      {
        title: 'Physician Assistant',
        description: 'Practice medicine under the supervision of physicians',
        skills: ['Diagnosis', 'Patient Care', 'Medical Knowledge'],
        education: 'Master\'s degree from accredited PA program',
        salary: '$100,000 - $150,000',
        outlook: 'Very high demand'
      },
      {
        title: 'Physical Therapist',
        description: 'Help patients recover from injuries and improve mobility',
        skills: ['Anatomy', 'Therapeutic Exercise', 'Patient Assessment'],
        education: 'Doctor of Physical Therapy (DPT)',
        salary: '$75,000 - $110,000',
        outlook: 'Strong growth expected'
      },
      {
        title: 'Medical Laboratory Technician',
        description: 'Perform tests to help diagnose and treat diseases',
        skills: ['Lab Procedures', 'Data Analysis', 'Quality Control'],
        education: 'Associate\'s or Bachelor\'s in Medical Technology',
        salary: '$50,000 - $75,000',
        outlook: 'Steady demand'
      },
      {
        title: 'Occupational Therapist',
        description: 'Help patients develop skills for daily living and work',
        skills: ['Rehabilitation', 'Patient Assessment', 'Therapy Planning'],
        education: 'Master\'s in Occupational Therapy',
        salary: '$70,000 - $100,000',
        outlook: 'Growing field'
      }
    ],
    business: [
      {
        title: 'Business Analyst',
        description: 'Analyze business processes and recommend improvements',
        skills: ['Analytics', 'Communication', 'Problem Solving'],
        education: 'Bachelor\'s in Business Administration',
        salary: '$55,000 - $85,000',
        outlook: 'Steady growth'
      },
      {
        title: 'Marketing Manager',
        description: 'Develop and execute marketing strategies to grow brand awareness',
        skills: ['SEO', 'Analytics', 'Content Strategy', 'Campaigns'],
        education: 'Bachelor\'s in Marketing or Business',
        salary: '$60,000 - $110,000',
        outlook: 'Good opportunities'
      },
      {
        title: 'Financial Analyst',
        description: 'Evaluate financial data to support investment decisions',
        skills: ['Financial Modeling', 'Excel', 'Analytics'],
        education: 'Bachelor\'s in Finance or Accounting',
        salary: '$60,000 - $100,000',
        outlook: 'Stable demand'
      }
    ],
    creative: [
      {
        title: 'Graphic Designer',
        description: 'Create visual concepts to communicate ideas',
        skills: ['Design Software', 'Creativity', 'Communication'],
        education: 'Bachelor\'s in Graphic Design or related field',
        salary: '$40,000 - $70,000',
        outlook: 'Competitive field'
      },
      {
        title: 'UX/UI Designer',
        description: 'Design user interfaces and experiences for digital products',
        skills: ['Wireframing', 'Prototyping', 'User Research', 'Figma'],
        education: 'Bachelor\'s in Design or related field',
        salary: '$65,000 - $110,000',
        outlook: 'High demand'
      }
    ],
    education: [
      {
        title: 'Teacher',
        description: 'Educate students in various subjects and grade levels',
        skills: ['Communication', 'Patience', 'Subject Knowledge'],
        education: 'Bachelor\'s in Education + Teaching License',
        salary: '$40,000 - $70,000',
        outlook: 'Stable demand'
      },
      {
        title: 'School Counselor',
        description: 'Help students with academic and personal development',
        skills: ['Counseling', 'Communication', 'Problem Solving'],
        education: 'Master\'s in School Counseling',
        salary: '$50,000 - $80,000',
        outlook: 'Growing need'
      }
    ]
  };

  // Get all categories ranked by scores for diverse recommendations
  const allCategoriesRanked = Object.entries(baseScores)
    .sort(([,a], [,b]) => b - a)
    .map(([cat]) => cat);
  
  // Prefer ML predictions, but include all categories for diversity
  let primaryCategories = predictedCategories.length > 0 
    ? predictedCategories 
    : allCategoriesRanked.slice(0, 3);
  
  // Calculate match percentages based on scores
  const maxScore = Math.max(...Object.values(baseScores), 1);
  
  // Generate recommendations from all categories (10-15 total)
  const allRecs = [];
  const rankBonus = [20, 15, 10, 7, 5]; // Decreasing bonus for ranking
  
  // Include careers from primary categories (top matches)
  for (let i = 0; i < primaryCategories.length && i < 3; i++) {
    const category = primaryCategories[i];
    const careers = careerDatabase[category] || [];
    const bonus = rankBonus[i] || 0;
    const baseScore = baseScores[category] || 0;
    
    for (const career of careers) {
      const matchScore = Math.min(95, Math.max(60, baseScore * 10 + bonus));
      allRecs.push({
        ...career,
        matchPercentage: Math.round(matchScore),
        reasoning: `Strong match based on your ${category} interests and assessment responses.`
      });
    }
  }
  
  // Add diverse recommendations from other categories
  const allCategoryNames = ['technology', 'healthcare', 'business', 'creative', 'education'];
  for (const category of allCategoryNames) {
    if (primaryCategories.includes(category)) continue; // Already added
    
    const careers = careerDatabase[category] || [];
    const baseScore = baseScores[category] || 0;
    
    // Include 2-3 careers from each other category for diversity
    for (const career of careers.slice(0, Math.min(3, careers.length))) {
      const matchScore = Math.min(85, Math.max(55, baseScore * 10 + 5));
      allRecs.push({
        ...career,
        matchPercentage: Math.round(matchScore),
        reasoning: `Potentially good fit based on your assessment responses.`
      });
    }
  }
  
  // Sort by match percentage (descending)
  allRecs.sort((a, b) => b.matchPercentage - a.matchPercentage);
  
  // Return 10-15 recommendations (prioritize top matches but include diversity)
  recommendations.push(...allRecs.slice(0, 15));
  
  // If still no recommendations (fallback)
  if (recommendations.length === 0) {
    // Add a mix from all categories
    for (const category of allCategoryNames.slice(0, 3)) {
      const careers = (careerDatabase[category] || []).slice(0, 2);
      for (const career of careers) {
        recommendations.push({
          ...career,
          matchPercentage: 70,
          reasoning: 'Based on your assessment responses.'
        });
      }
    }
  }

  return recommendations.slice(0, 15); // Return up to 15 recommendations
};

export default router;
