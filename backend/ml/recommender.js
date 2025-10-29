// Lightweight ML-style recommender using k-NN over historical labeled data.
// No native deps; pure JS so it works in constrained Windows environments.

/**
 * Build a feature vector from assessment responses.
 * The vector aggregates category ratings and simple keyword hits.
 * @param {Array<{category: string, response_value: string, question_type: string}>} responses
 * @returns {number[]} feature vector in fixed order
 */
export function buildFeatureVector(responses) {
  const categories = ['technology', 'healthcare', 'business', 'creative', 'education'];
  const scores = Object.fromEntries(categories.map(c => [c, 0]));

  // Map personality traits to career categories with weights
  const personalityMappings = {
    'personality_extroversion': { business: 2, education: 2, healthcare: 1 },
    'personality_conscientiousness': { technology: 2, healthcare: 2, business: 2 },
    'personality_openness': { creative: 3, technology: 2, education: 1 },
    'personality_agreeableness': { healthcare: 3, education: 2 },
    'personality_emotional_stability': { healthcare: 3, technology: 1 },
    'personality_leadership': { business: 3, education: 1 },
    'personality_teamwork': { healthcare: 2, education: 2, business: 1 },
    'personality_creativity': { creative: 4, technology: 1 },
    'personality_persistence': { technology: 2, business: 2 },
    'personality_risk_tolerance': { business: 2, technology: 1 },
    'personality_stress_tolerance': { healthcare: 2, technology: 1 },
    'personality_adaptability': { technology: 2, business: 1 },
    'personality_empathy': { healthcare: 3, education: 2 },
    'personality_decision_making': { business: 3, technology: 1 },
    'personality_detail_orientation': { technology: 2, healthcare: 1 },
    'personality_learning_orientation': { technology: 2, education: 2 },
    'personality_autonomy': { technology: 2, business: 1 },
    'personality_integrity': { healthcare: 1, education: 1 },
    'personality_patience': { education: 2, healthcare: 1 },
    'personality_ambition': { business: 3, technology: 1 },
    'personality_planning': { business: 2, technology: 1 },
    'personality_resilience': { healthcare: 2, technology: 1 },
    'personality_communication_style': { business: 2, education: 2, healthcare: 1 },
    'personality_introversion': { technology: 2, creative: 1 },
    'personality_analytical_thinking': { technology: 3, business: 1 },
    'personality_innovation_drive': { technology: 3, creative: 2 },
    'personality_service_orientation': { healthcare: 3, education: 2 },
    'personality_big_picture': { business: 2, creative: 1 },
    'personality_time_management': { business: 2, technology: 1 },
    'personality_proactivity': { business: 2, technology: 1 }
  };

  // Map response values to numeric scores
  const responseScores = {
    'strongly disagree': 1,
    'disagree': 2,
    'neutral': 3,
    'agree': 4,
    'strongly agree': 5
  };

  for (const r of responses) {
    const category = (r.category || '').toLowerCase();
    const type = (r.question_type || '').toLowerCase();
    const value = String(r.response_value || '').toLowerCase().trim();

    if (type === 'rating') {
      const rating = Number.parseInt(value, 10);
      if (Number.isFinite(rating)) {
        // Direct category mapping for rating questions
        if (category.includes('technology')) scores.technology += rating * 2;
        if (category.includes('health')) scores.healthcare += rating * 2;
        if (category.includes('business')) scores.business += rating * 2;
        if (category.includes('creative')) scores.creative += rating * 2;
        if (category.includes('education')) scores.education += rating * 2;
      }
    } else if (type === 'multiple_choice') {
      // Map personality questions
      if (personalityMappings[category]) {
        const score = responseScores[value] || 3; // default to neutral if unknown
        for (const [cat, weight] of Object.entries(personalityMappings[category])) {
          scores[cat] += weight * (score - 2); // center around neutral (3 - 2 = 1)
        }
      }
      
      // Map explicit career mentions
      if (value.includes('technology') || value.includes('programming') || value.includes('software')) scores.technology += 3;
      if (value.includes('health') || value.includes('medical') || value.includes('nurse')) scores.healthcare += 3;
      if (value.includes('business') || value.includes('management') || value.includes('marketing')) scores.business += 3;
      if (value.includes('creative') || value.includes('design') || value.includes('art')) scores.creative += 3;
      if (value.includes('education') || value.includes('teaching') || value.includes('academic')) scores.education += 3;
      
      // Environment preferences
      if (value.includes('laboratory') || value.includes('research')) { scores.technology += 2; scores.healthcare += 1; }
      if (value.includes('creative studio')) scores.creative += 2;
      if (value.includes('office') || value.includes('corporate')) scores.business += 2;
      if (value.includes('remote')) scores.technology += 1;
    }
  }

  return categories.map(c => scores[c]);
}

/**
 * Compute cosine similarity between two numeric vectors.
 */
export function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i] || 0;
    const bi = b[i] || 0;
    dot += ai * bi;
    na += ai * ai;
    nb += bi * bi;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb) || 1;
  return dot / denom;
}

/**
 * Predict top career categories using k-NN over historical examples.
 * @param {number[]} featureVector current user's vector
 * @param {{vector:number[], label:string}[]} trainingData examples with labels
 * @param {number} k number of neighbors
 * @returns {string[]} ranked category labels
 */
export function predictCategoriesKnn(featureVector, trainingData, k = 5) {
  if (!Array.isArray(trainingData) || trainingData.length === 0) return [];
  const scored = trainingData.map(ex => ({
    label: ex.label,
    score: cosineSimilarity(featureVector, ex.vector || [])
  }));
  scored.sort((a, b) => b.score - a.score);
  const topK = scored.slice(0, Math.max(1, Math.min(k, scored.length)));
  // Distance-weighted voting to improve robustness
  const weights = new Map();
  for (const n of topK) {
    const w = Math.max(0, n.score); // ignore negative similarities
    weights.set(n.label, (weights.get(n.label) || 0) + w);
  }
  return [...weights.entries()].sort(([,a],[,b]) => b - a).map(([label]) => label);
}

/**
 * Load training examples from database (if using pool).
 * @param {any} pool - MySQL pool instance (optional)
 * @returns {Promise<Array>} training examples from DB
 */
export async function loadTrainingDataFromDB(pool = null) {
  if (!pool) return [];
  
  try {
    const [rows] = await pool.execute(
      'SELECT feature_vector, true_category FROM ml_training_examples ORDER BY created_at DESC LIMIT 500'
    );
    return rows.map(row => ({
      vector: JSON.parse(row.feature_vector),
      label: row.true_category
    }));
  } catch (error) {
    console.error('Failed to load training data from DB:', error.message);
    return [];
  }
}

/**
 * Get combined training data from database + synthetic examples.
 * @param {any} pool - MySQL pool instance (optional)
 * @returns {Promise<Array>} combined training examples
 */
export async function getTrainingData(pool = null) {
  const dbExamples = await loadTrainingDataFromDB(pool);
  const synthetic = getDefaultTrainingData();
  
  // Prefer real data, supplement with synthetic if needed
  if (dbExamples.length >= 10) {
    return [...dbExamples, ...synthetic.slice(0, 5)]; // Add some synthetic for coverage
  }
  return synthetic; // Fall back to synthetic if not enough real data
}

/**
 * Provide a small synthetic training set if none exists yet.
 * This enables ML-like behavior without external datasets.
 */
export function getDefaultTrainingData() {
  // Base archetypes (order: technology, healthcare, business, creative, education)
  const tech = [8, 1, 2, 3, 1];
  const health = [1, 8, 2, 1, 3];
  const business = [2, 1, 8, 2, 1];
  const creative = [2, 1, 1, 8, 1];
  const education = [1, 2, 1, 1, 8];

  // Diversified examples to improve k-NN neighborhood quality
  const data = [
    // Technology-oriented
    { vector: tech, label: 'technology' },
    { vector: [9, 1, 2, 2, 1], label: 'technology' },           // strong programming, low others
    { vector: [8, 2, 3, 2, 1], label: 'technology' },           // tech with some business

    // Healthcare-oriented
    { vector: health, label: 'healthcare' },
    { vector: [2, 9, 2, 1, 3], label: 'healthcare' },           // clinical focus
    { vector: [1, 8, 1, 2, 4], label: 'healthcare' },           // health + education

    // Business-oriented
    { vector: business, label: 'business' },
    { vector: [3, 2, 9, 2, 1], label: 'business' },             // analytics/management heavy
    { vector: [2, 1, 8, 3, 2], label: 'business' },             // business + creative

    // Creative-oriented
    { vector: creative, label: 'creative' },
    { vector: [2, 1, 2, 9, 1], label: 'creative' },             // design heavy
    { vector: [3, 1, 3, 8, 1], label: 'creative' },             // creative + business

    // Education-oriented
    { vector: education, label: 'education' },
    { vector: [1, 3, 1, 2, 9], label: 'education' },            // pedagogy strong
    { vector: [2, 4, 2, 2, 8], label: 'education' }             // education + healthcare
  ];

  return data;
}

/**
 * Convert predicted categories to structured recommendations using a catalog.
 */
export function categoriesToRecommendations(predictedCategories, catalog, baseScores) {
  const recommendations = [];
  const rankBonus = [15, 10, 5];
  for (let i = 0; i < Math.min(3, predictedCategories.length); i++) {
    const category = predictedCategories[i];
    const careers = catalog[category] || [];
    for (const career of careers) {
      const base = Math.max(0, Math.min(100, (baseScores[category] || 0) * 10));
      const match = Math.max(55, Math.min(96, base + rankBonus[i]));
      recommendations.push({
        ...career,
        matchPercentage: Math.round(match),
        reasoning: `ML-kNN indicates strong similarity to ${category} profiles.`
      });
    }
  }
  return recommendations;
}

/**
 * Call a configured generative endpoint (for example Google Gemini / Generative Language API)
 * to produce structured career recommendations. This function is intentionally generic:
 * - It reads GEMINI_API_URL and GEMINI_API_KEY (or GEMINI_BEARER_TOKEN) from env.
 * - It POSTs a JSON payload { prompt } and tries to parse a variety of common response shapes.
 *
 * Set GEMINI_API_URL to the full HTTP(s) endpoint you want to call.
 * For Google Generative Language API an example endpoint is:
 *  https://generativelanguage.googleapis.com/v1beta2/models/text-bison:generate?key=YOUR_API_KEY
 * or use Vertex AI endpoint with a Bearer token.
 *
 * The model is asked to return strict JSON: an array of recommendation objects with
 * fields: title, description, skills (array), education, salary, outlook, matchPercentage, reasoning
 */
export async function callGeminiForRecommendations(responses, careerCatalog = {}, maxRecommendations = 5) {
  const url = process.env.GEMINI_API_URL;
  const apiKey = process.env.GEMINI_API_KEY;
  const bearer = process.env.GEMINI_BEARER_TOKEN;

  if (!url || (!apiKey && !bearer)) {
    throw new Error('Gemini endpoint or key not configured (GEMINI_API_URL + GEMINI_API_KEY|GEMINI_BEARER_TOKEN)');
  }

  // Build a human-readable summary of responses to include in the prompt
  const summaryLines = responses.map(r => {
    const q = r.question_type ? `(${r.question_type}) ` : '';
    const cat = r.category ? `[${r.category}] ` : '';
    const val = (r.response_value || (r.response_data ? JSON.stringify(r.response_data) : ''));
    return `${cat}${q}${val}`;
  }).slice(0, 200);

  const prompt = `You are an expert career counselor. Given the following assessment responses from a student, generate up to ${maxRecommendations} career recommendations.
Return ONLY a JSON array. Each element must be an object with these fields: title (string), description (string), skills (array of strings), education (string), salary (string), outlook (string), matchPercentage (number 0-100), reasoning (string).

Responses:\n${summaryLines.join('\n')}

Also, when relevant, prefer concise, actionable recommendations and cite 1-2 short reasons in the reasoning field that tie back to the student's responses.`;

  const body = {
    prompt,
    maxOutputTokens: 1024,
    temperature: 0.2,
  };

  const headers = {
    'Content-Type': 'application/json'
  };
  if (apiKey) {
    // Support APIs that accept ?key= in URL or Authorization header if needed
    // If the key is not in the URL, caller can include it in GEMINI_API_URL query string.
  }
  if (bearer) headers['Authorization'] = `Bearer ${bearer}`;

  // Use global fetch which is available in modern Node.js. The user should run node >=18.
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!res.ok) {
    const text = await res.text().catch(() => '<no body>');
    throw new Error(`Gemini request failed: ${res.status} ${res.statusText} - ${text}`);
  }

  const data = await res.json().catch(async () => {
    const txt = await res.text();
    throw new Error('Invalid JSON from Gemini: ' + txt);
  });

  // Robustly extract model text from common shapes
  let textOut = '';
  if (typeof data === 'string') textOut = data;
  else if (data.output && Array.isArray(data.output) && data.output[0].content) textOut = data.output[0].content;
  else if (data.candidates && data.candidates[0] && data.candidates[0].content) textOut = data.candidates[0].content;
  else if (data.choices && data.choices[0] && (data.choices[0].message?.content || data.choices[0].text)) textOut = data.choices[0].message?.content || data.choices[0].text;
  else if (data.result) textOut = JSON.stringify(data.result);
  else textOut = JSON.stringify(data);

  // Try to find a JSON array in the model output
  const jsonMatch = textOut.match(/(\[\s*\{[\s\S]*\}\s*\])/m);
  let parsed = null;
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[1]);
    } catch (err) {
      // Fall through to try whole-text parse
    }
  }
  if (!parsed) {
    try {
      parsed = JSON.parse(textOut);
    } catch (err) {
      throw new Error('Could not parse JSON recommendations from Gemini response');
    }
  }

  if (!Array.isArray(parsed)) throw new Error('Gemini returned JSON that is not an array');

  // Normalize parsed items to the expected internal shape and limit
  const normalized = parsed.slice(0, maxRecommendations).map(item => ({
    title: item.title || item.career || 'Unknown',
    description: item.description || item.detail || '',
    skills: Array.isArray(item.skills) ? item.skills : (typeof item.skills === 'string' ? item.skills.split(/,|;|\band\b/).map(s => s.trim()) : []),
    education: item.education || item.education_requirements || '',
    salary: item.salary || item.salary_range || '',
    outlook: item.outlook || item.job_market_outlook || '',
    matchPercentage: Number(item.matchPercentage ?? item.match_percentage ?? Math.round((item.score || 75))),
    reasoning: item.reasoning || item.explanation || ''
  }));

  return normalized;
}

/**
 * Evaluate ML model performance using leave-one-out cross-validation.
 * @param {{vector:number[], label:string}[]} trainingData
 * @param {number} k number of neighbors
 * @returns {Object} metrics object with accuracy, precision, recall, f1, confusion matrix
 */
export function evaluateModel(trainingData, k = 5) {
  if (!Array.isArray(trainingData) || trainingData.length < 2) {
    return {
      accuracy: 0,
      precision: {},
      recall: {},
      f1: {},
      confusionMatrix: {},
      totalTests: 0,
      message: 'Insufficient data for evaluation'
    };
  }

  const labels = new Set(trainingData.map(d => d.label));
  const confusion = new Map(); // 'true_label:predicted_label' -> count
  let correct = 0;

  // Leave-one-out cross-validation
  for (let i = 0; i < trainingData.length; i++) {
    const testSample = trainingData[i];
    const trainSet = trainingData.filter((_, idx) => idx !== i);
    
    const predictions = predictCategoriesKnn(testSample.vector, trainSet, k);
    const predicted = predictions[0] || 'unknown';
    const trueLabel = testSample.label;

    const key = `${trueLabel}:${predicted}`;
    confusion.set(key, (confusion.get(key) || 0) + 1);

    if (predicted === trueLabel) correct++;
  }

  const accuracy = correct / trainingData.length;

  // Calculate per-label metrics
  const precision = {};
  const recall = {};
  const f1 = {};
  const confusionMatrix = {};

  for (const label of labels) {
    let tp = 0, fp = 0, fn = 0;

    for (const [key, count] of confusion.entries()) {
      const [trueL, predL] = key.split(':');
      if (trueL === label && predL === label) tp += count;
      if (predL === label && trueL !== label) fp += count;
      if (trueL === label && predL !== label) fn += count;
    }

    precision[label] = tp + fp > 0 ? tp / (tp + fp) : 0;
    recall[label] = tp + fn > 0 ? tp / (tp + fn) : 0;
    f1[label] = precision[label] + recall[label] > 0 
      ? (2 * precision[label] * recall[label]) / (precision[label] + recall[label])
      : 0;

    // Build confusion matrix row
    confusionMatrix[label] = {};
    for (const otherLabel of labels) {
      const key = `${label}:${otherLabel}`;
      confusionMatrix[label][otherLabel] = confusion.get(key) || 0;
    }
  }

  return {
    accuracy: Math.round(accuracy * 10000) / 100, // percentage with 2 decimals
    precision: Object.fromEntries(Object.entries(precision).map(([k, v]) => [k, Math.round(v * 10000) / 100])),
    recall: Object.fromEntries(Object.entries(recall).map(([k, v]) => [k, Math.round(v * 10000) / 100])),
    f1: Object.fromEntries(Object.entries(f1).map(([k, v]) => [k, Math.round(v * 10000) / 100])),
    confusionMatrix,
    totalTests: trainingData.length,
    k,
    message: 'Evaluation complete'
  };
}

/**
 * Get current ML model performance metrics.
 * @param {any} pool - MySQL pool instance (optional)
 * @returns {Promise<Object>} evaluation results
 */
export async function getModelMetrics(pool = null) {
  const trainingData = await getTrainingData(pool);
  return evaluateModel(trainingData, 3);
}


