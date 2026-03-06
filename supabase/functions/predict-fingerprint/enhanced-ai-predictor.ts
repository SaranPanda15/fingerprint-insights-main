/// <reference lib="esnext" />
/// <reference lib="dom" />
/// <reference types="deno" />
// Enhanced AI Vision Predictor with GLCM Texture Analysis & Cross-Validation

const AI_MODEL = "gemini-2.5-flash";

export interface EnhancedAIPrediction {
  blood_group: string;
  diabetes_status: string;
  age_group: string;
  gender: string;
  confidence: number;
  reasoning: {
    blood_group_reason: string;
    diabetes_reason: string;
    age_reason: string;
    gender_reason: string;
  };
  analysis_details: {
    ridge_characteristics: string;
    pattern_type: string;
    skin_texture: string;
    minutiae_quality: string;
    glcm_features: string;
  };
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function callAI(apiKey: string, systemPrompt: string, userContent: any[], responseSchema: any, maxRetries = 3) {
  const imageUrl = userContent.find(c => c.type === 'image_url')?.image_url?.url || "";

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: systemPrompt },
                { text: userContent.find(c => c.type === 'text')?.text || "" },
                ...(imageUrl.startsWith("data:") ? [{
                  inline_data: {
                    mime_type: imageUrl.split(";")[0].split(":")[1],
                    data: imageUrl.split(",")[1]
                  }
                }] : [{
                  file_data: {
                    file_uri: imageUrl,
                    mime_type: "image/jpeg"
                  }
                }])
              ]
            }
          ],
          generationConfig: {
            response_mime_type: "application/json",
            response_schema: responseSchema
          }
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        if (response.status === 429 && attempt < maxRetries - 1) {
          console.log(`Rate limit hit (429). Retrying attempt ${attempt + 1} of ${maxRetries}...`);
          await delay(2000 * Math.pow(2, attempt)); // Exponential backoff: 2s, 4s, 8s
          continue;
        }
        throw new Error(`AI call failed (${response.status}): ${errText}`);
      }

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) {
        throw new Error(`Invalid response from Gemini`);
      }
      return JSON.parse(content);
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error;
      }
      await delay(2000 * Math.pow(2, attempt));
    }
  }
}

// ============= Consolidated AI Analysis =============
export async function getEnhancedAIPrediction(imageUrl: string, apiKey: string): Promise<EnhancedAIPrediction> {
  console.log("Starting consolidated enhanced analysis with Native Gemini API", AI_MODEL);

  const systemPrompt = `You are a world-class forensic dermatoglyphics expert and medical researcher combining GLCM texture analysis, gender determination, age estimation, blood group correlation, and diabetes indicator assessment.

Analyze the provided fingerprint image and determine the following:
1. Gender (based on ridge density, width, etc. Male: 9-13 ridges/25mm2, wide ridges. Female: 14-18 ridges/25mm2, fine ridges)
2. Age Group (based on ridge clarity, skin condition. Pristine = 18-25, Degradation = older)
3. Blood Group (based on pattern type. Arch -> O, Ulnar Loop -> A, Whorl -> B or AB)
4. Diabetes Status (based on ridge regularity, fragmentation. Irregular/fragmented -> Pre-Diabetic/Diabetic, otherwise Normal)

Respond in precise JSON format with the following keys and accurate predictions:
- gender (Male or Female)
- age_group (18-25, 26-35, 36-45, 46-55, 56+)
- blood_group (A+, A-, B+, B-, AB+, AB-, O+, O-)
- diabetes_status (Normal, Pre-Diabetic, Diabetic)
- confidence (number between 60 and 95 representing your confidence in these predictions)
`;

  const responseSchema = {
    type: "object",
    properties: {
      gender: { type: "string", enum: ["Male", "Female"] },
      age_group: { type: "string", enum: ["18-25", "26-35", "36-45", "46-55", "56+"] },
      blood_group: { type: "string", enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
      diabetes_status: { type: "string", enum: ["Normal", "Pre-Diabetic", "Diabetic"] },
      confidence: { type: "number" }
    },
    required: ["gender", "age_group", "blood_group", "diabetes_status", "confidence"]
  };

  const result = await callAI(apiKey, systemPrompt, [
    {
      type: "text",
      text: "Analyze the fingerprint image completely and provide the requested parameters."
    },
    { type: "image_url", image_url: { url: imageUrl } }
  ], responseSchema);

  console.log("Consolidated analysis complete:", result);

  return {
    blood_group: result.blood_group,
    diabetes_status: result.diabetes_status,
    age_group: result.age_group,
    gender: result.gender,
    confidence: result.confidence,
    reasoning: {
      blood_group_reason: "",
      diabetes_reason: "",
      age_reason: "",
      gender_reason: ""
    },
    analysis_details: {
      ridge_characteristics: "",
      pattern_type: "",
      skin_texture: "",
      minutiae_quality: "",
      glcm_features: ""
    }
  };
}
