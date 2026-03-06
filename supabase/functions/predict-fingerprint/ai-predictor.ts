// Direct AI prediction module using vision model
// Makes direct predictions based on visual analysis

export interface AIPrediction {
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
}

export async function getAIPrediction(imageUrl: string, apiKey: string): Promise<AIPrediction> {
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-pro",
      messages: [
        {
          role: "system",
          content: `You are an expert dermatoglyphics analyst with deep knowledge of fingerprint biometrics research.

Analyze the fingerprint image and make predictions based on established dermatoglyphics correlations:

## GENDER PREDICTION (Most Important - Be Accurate):
- Ridge count: Men typically have LOWER ridge counts (less than 13 ridges per 5mm)
- Ridge count: Women typically have HIGHER ridge counts (more than 13 ridges per 5mm)  
- Ridge thickness: Male ridges are typically THICKER and more pronounced
- Ridge thickness: Female ridges are typically FINER and more delicate
- Pattern clarity: Male prints often show bolder, more defined patterns
- Skin texture: Male fingerprints often show coarser skin texture

## AGE PREDICTION:
- Young (18-25): Very clear ridges, high contrast, smooth texture, sharp minutiae
- Young Adult (26-35): Clear ridges, good definition, minimal wear
- Middle Age (36-45): Some ridge wear, slight reduction in clarity
- Mature (46-55): Visible wear patterns, reduced ridge definition
- Senior (56+): Significant wear, faded ridges, lower contrast

## BLOOD GROUP CORRELATION (Based on dermatoglyphics research):
- Whorl patterns: More common in B and AB blood groups
- Loop patterns: More common in A and O blood groups
- Arch patterns: More common in O blood group
- High ridge density + Whorl: Suggests B+ or AB+
- Low ridge density + Arch: Suggests O- or O+
- Medium density + Loop: Suggests A+ or A-

## DIABETES INDICATORS:
- Irregular ridge flow patterns may indicate metabolic conditions
- Unusual minutiae distribution can correlate with diabetes
- Pattern fragmentation or breaks may suggest pre-diabetic conditions
- Clear, regular patterns typically indicate normal glucose metabolism

Be precise and base your predictions on what you actually observe in the image.`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this fingerprint image carefully. Look at:
1. Ridge thickness and spacing to determine gender
2. Ridge clarity and skin condition to estimate age
3. Pattern type (arch/loop/whorl) and ridge density for blood group
4. Ridge regularity for diabetes assessment

Make your best predictions based on visible biometric features.`
            },
            {
              type: "image_url",
              image_url: { url: imageUrl }
            }
          ]
        }
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "submit_prediction",
            description: "Submit fingerprint analysis predictions",
            parameters: {
              type: "object",
              properties: {
                gender: { 
                  type: "string", 
                  enum: ["Male", "Female"],
                  description: "Based on ridge thickness and density - thicker/lower density = Male, finer/higher density = Female"
                },
                age_group: { 
                  type: "string", 
                  enum: ["18-25", "26-35", "36-45", "46-55", "56+"],
                  description: "Based on ridge clarity, skin condition, and wear patterns"
                },
                blood_group: { 
                  type: "string", 
                  enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
                  description: "Based on pattern type and ridge density correlations"
                },
                diabetes_status: { 
                  type: "string", 
                  enum: ["Normal", "Pre-Diabetic", "Diabetic"],
                  description: "Based on ridge regularity and pattern consistency"
                },
                confidence: {
                  type: "number",
                  minimum: 60,
                  maximum: 95,
                  description: "Overall confidence in predictions (60-95)"
                },
                gender_reason: {
                  type: "string",
                  description: "Brief explanation for gender prediction"
                },
                age_reason: {
                  type: "string", 
                  description: "Brief explanation for age prediction"
                },
                blood_group_reason: {
                  type: "string",
                  description: "Brief explanation for blood group prediction"
                },
                diabetes_reason: {
                  type: "string",
                  description: "Brief explanation for diabetes prediction"
                }
              },
              required: ["gender", "age_group", "blood_group", "diabetes_status", "confidence", "gender_reason", "age_reason", "blood_group_reason", "diabetes_reason"],
              additionalProperties: false
            }
          }
        }
      ],
      tool_choice: { type: "function", function: { name: "submit_prediction" } }
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("AI prediction failed:", errorText);
    throw new Error("AI prediction failed");
  }

  const data = await response.json();
  const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
  
  if (!toolCall?.function?.arguments) {
    throw new Error("Invalid AI prediction response");
  }

  const prediction = JSON.parse(toolCall.function.arguments);
  
  return {
    blood_group: prediction.blood_group,
    diabetes_status: prediction.diabetes_status,
    age_group: prediction.age_group,
    gender: prediction.gender,
    confidence: prediction.confidence,
    reasoning: {
      blood_group_reason: prediction.blood_group_reason,
      diabetes_reason: prediction.diabetes_reason,
      age_reason: prediction.age_reason,
      gender_reason: prediction.gender_reason
    }
  };
}
