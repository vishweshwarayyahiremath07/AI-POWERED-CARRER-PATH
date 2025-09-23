import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';
import { buildFeatureVector, predictCategoriesKnn, getDefaultTrainingData, categoriesToRecommendations } from '../ml/recommender.js';
import { authenticateToken, requireVerified } from '../middleware/auth.js';

const router = express.Router();

// Get all assessment questions
router.get('/questions', authenticateToken, async (req, res) => {
  try {
    const [questions] = await pool.execute(
      'SELECT id, question_text, question_type, category, options FROM assessment_questions WHERE is_active = TRUE ORDER BY id'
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

    // Get total questions count
    const [questionCount] = await pool.execute(
      'SELECT COUNT(*) as total FROM assessment_questions WHERE is_active = TRUE'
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
  const trainingData = getDefaultTrainingData();
  const predictedCategories = predictCategoriesKnn(featureVector, trainingData, 3);

  const baseScores = {
    technology: featureVector[0] || 0,
    healthcare: featureVector[1] || 0,
    business: featureVector[2] || 0,
    creative: featureVector[3] || 0,
    education: featureVector[4] || 0
  };

  // Career catalog reused from original implementation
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
      }
    ]
  };

  // Prefer ML-derived categories; if empty, fall back to score ranking
  let categoriesRanked = predictedCategories;
  if (!categoriesRanked || categoriesRanked.length === 0) {
    categoriesRanked = Object.entries(baseScores).sort(([,a], [,b]) => b - a).slice(0, 3).map(([c]) => c);
  }

  const mlRecs = categoriesToRecommendations(categoriesRanked, careerDatabase, baseScores);
  recommendations.push(...mlRecs);

  // If no specific matches, provide general recommendations
  if (recommendations.length === 0) {
    recommendations.push(
      {
        title: 'General Manager',
        description: 'Oversee operations and lead teams in various industries',
        skills: ['Leadership', 'Communication', 'Problem Solving'],
        education: 'Bachelor\'s degree in any field',
        salary: '$50,000 - $100,000',
        outlook: 'Good opportunities across industries',
        matchPercentage: 70,
        reasoning: 'Based on your responses, you have well-rounded skills suitable for management roles.'
      }
    );
  }

  return recommendations.slice(0, 5); // Return top 5 recommendations
};

export default router;
