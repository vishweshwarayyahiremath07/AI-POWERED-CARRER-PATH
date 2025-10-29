#!/usr/bin/env node
import { getDefaultTrainingData, predictCategoriesKnn } from '../ml/recommender.js';

function leaveOneOutAccuracy(trainingData, k) {
  let correct = 0;
  for (let i = 0; i < trainingData.length; i++) {
    const test = trainingData[i];
    const train = trainingData.filter((_, idx) => idx !== i);
    const predicted = predictCategoriesKnn(test.vector, train, k);
    const top = predicted && predicted.length ? predicted[0] : null;
    if (top === test.label) correct++;
  }
  return correct / trainingData.length;
}

async function main() {
  const trainingData = getDefaultTrainingData();
  console.log(`Loaded ${trainingData.length} training examples.`);
  for (let k = 1; k <= Math.min(5, trainingData.length); k++) {
    const acc = leaveOneOutAccuracy(trainingData, k);
    console.log(`k=${k}  accuracy=${(acc * 100).toFixed(2)}%`);
  }
}

main().catch(err => {
  console.error('Evaluation error:', err);
  process.exit(1);
});
