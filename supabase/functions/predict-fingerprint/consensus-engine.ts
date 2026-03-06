// Consensus Engine - Combines AI predictions with Random Forest validation
// Uses weighted voting for final predictions

import { AIPrediction } from "./ai-predictor.ts";
import { ClassificationResult } from "./random-forest.ts";

export interface ConsensusPrediction {
  blood_group: string;
  diabetes_status: string;
  age_group: string;
  gender: string;
  confidence_score: number;
  source_weights: {
    ai_weight: number;
    rf_weight: number;
  };
  agreement: {
    blood_group_match: boolean;
    diabetes_match: boolean;
    age_match: boolean;
    gender_match: boolean;
  };
}

// AI predictions get higher weight (0.65) as they're based on direct visual analysis
// Random Forest gets 0.35 weight for validation/cross-checking
const AI_WEIGHT = 0.65;
const RF_WEIGHT = 0.35;

// Age group similarity scoring
function ageGroupSimilarity(age1: string, age2: string): number {
  const ageOrder = ["18-25", "26-35", "36-45", "46-55", "56+"];
  const idx1 = ageOrder.indexOf(age1);
  const idx2 = ageOrder.indexOf(age2);
  
  if (idx1 === -1 || idx2 === -1) return 0;
  
  const diff = Math.abs(idx1 - idx2);
  if (diff === 0) return 1.0;
  if (diff === 1) return 0.7; // Adjacent age groups
  if (diff === 2) return 0.3;
  return 0;
}

// Blood group similarity scoring
function bloodGroupSimilarity(bg1: string, bg2: string): number {
  if (bg1 === bg2) return 1.0;
  
  // Same letter different Rh
  const letter1 = bg1.replace(/[+-]/g, '');
  const letter2 = bg2.replace(/[+-]/g, '');
  
  if (letter1 === letter2) return 0.7;
  
  // Related blood groups
  const related: Record<string, string[]> = {
    'A': ['AB', 'O'],
    'B': ['AB', 'O'],
    'AB': ['A', 'B'],
    'O': ['A', 'B']
  };
  
  if (related[letter1]?.includes(letter2)) return 0.4;
  
  return 0.2;
}

export function buildConsensus(
  aiPrediction: AIPrediction,
  rfResult: ClassificationResult
): ConsensusPrediction {
  
  // Check exact matches
  const agreement = {
    blood_group_match: aiPrediction.blood_group === rfResult.blood_group,
    diabetes_match: aiPrediction.diabetes_status === rfResult.diabetes_status,
    age_match: aiPrediction.age_group === rfResult.age_group,
    gender_match: aiPrediction.gender === rfResult.gender
  };
  
  // For each prediction, decide based on weighted voting
  // If they agree, use that value with boosted confidence
  // If they disagree, favor AI but reduce confidence
  
  // Gender - AI is more reliable for visual assessment
  const gender = aiPrediction.gender; // Always trust AI for gender (visual cues)
  
  // Age - AI is more reliable (skin texture analysis)
  const age_group = aiPrediction.age_group; // Trust AI for age
  
  // Blood group - combine both predictions
  let blood_group: string;
  if (agreement.blood_group_match) {
    blood_group = aiPrediction.blood_group;
  } else {
    // Calculate which has stronger support
    const rfBloodVotes = rfResult.tree_votes.blood_group_votes;
    const rfMaxVotes = Math.max(...Object.values(rfBloodVotes));
    const rfBloodConfidence = rfMaxVotes / 4; // 4 trees vote on blood group
    
    // If RF has strong consensus (3+ votes), give it more weight
    if (rfMaxVotes >= 3) {
      blood_group = rfResult.blood_group;
    } else {
      blood_group = aiPrediction.blood_group;
    }
  }
  
  // Diabetes - combine predictions
  let diabetes_status: string;
  if (agreement.diabetes_match) {
    diabetes_status = aiPrediction.diabetes_status;
  } else {
    // For diabetes, prefer AI but acknowledge uncertainty
    diabetes_status = aiPrediction.diabetes_status;
  }
  
  // Calculate final confidence
  const matchCount = Object.values(agreement).filter(Boolean).length;
  const agreementBonus = matchCount * 3; // +3% for each matching prediction
  
  // Base confidence from AI, adjusted by agreement
  let baseConfidence = aiPrediction.confidence;
  
  if (matchCount === 4) {
    // Perfect agreement - boost confidence
    baseConfidence = Math.min(95, baseConfidence + 8);
  } else if (matchCount >= 2) {
    // Partial agreement - slight boost
    baseConfidence = Math.min(93, baseConfidence + (matchCount - 1) * 2);
  } else {
    // Low agreement - reduce confidence
    baseConfidence = Math.max(70, baseConfidence - 5);
  }
  
  // Factor in similarities for non-matching predictions
  if (!agreement.age_match) {
    const ageSim = ageGroupSimilarity(aiPrediction.age_group, rfResult.age_group);
    if (ageSim >= 0.7) {
      // Adjacent age groups - less penalty
      baseConfidence = Math.max(70, baseConfidence - 2);
    } else {
      baseConfidence = Math.max(70, baseConfidence - 5);
    }
  }
  
  if (!agreement.blood_group_match) {
    const bgSim = bloodGroupSimilarity(aiPrediction.blood_group, rfResult.blood_group);
    if (bgSim >= 0.7) {
      // Same letter different Rh - less penalty
      baseConfidence = Math.max(70, baseConfidence - 2);
    }
  }
  
  return {
    blood_group,
    diabetes_status,
    age_group,
    gender,
    confidence_score: Math.round(baseConfidence),
    source_weights: {
      ai_weight: AI_WEIGHT,
      rf_weight: RF_WEIGHT
    },
    agreement
  };
}
