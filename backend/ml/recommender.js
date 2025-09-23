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

  for (const r of responses) {
    const category = (r.category || '').toLowerCase();
    const type = (r.question_type || '').toLowerCase();
    const value = String(r.response_value || '').toLowerCase();

    if (type === 'rating') {
      const rating = Number.parseInt(value, 10);
      if (Number.isFinite(rating)) {
        for (const c of categories) {
          if (category.includes(c)) scores[c] += rating;
        }
      }
    } else if (type === 'multiple_choice') {
      if (value.includes('technology') || value.includes('programming')) scores.technology += 3;
      if (value.includes('health') || value.includes('medical')) scores.healthcare += 3;
      if (value.includes('business') || value.includes('management')) scores.business += 3;
      if (value.includes('creative') || value.includes('design')) scores.creative += 3;
      if (value.includes('education') || value.includes('teaching')) scores.education += 3;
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
  const counts = new Map();
  for (const n of topK) counts.set(n.label, (counts.get(n.label) || 0) + 1);
  return [...counts.entries()].sort(([,a],[,b]) => b - a).map(([label]) => label);
}

/**
 * Provide a small synthetic training set if none exists yet.
 * This enables ML-like behavior without external datasets.
 */
export function getDefaultTrainingData() {
  const tech = [8, 1, 2, 3, 1];
  const health = [1, 8, 2, 1, 3];
  const business = [2, 1, 8, 2, 1];
  const creative = [2, 1, 1, 8, 1];
  const education = [1, 2, 1, 1, 8];
  return [
    { vector: tech, label: 'technology' },
    { vector: health, label: 'healthcare' },
    { vector: business, label: 'business' },
    { vector: creative, label: 'creative' },
    { vector: education, label: 'education' }
  ];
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


