// Feature extraction module for fingerprint analysis
// Extracts numerical features for Random Forest-style classification

export interface ExtractedFeatures {
  // Pattern features
  pattern_type_code: number; // 0=Arch, 1=Loop, 2=Whorl
  pattern_subtype_code: number; // More specific classification
  
  // Ridge features
  ridge_density_value: number; // Estimated ridges per 5mm (5-20)
  ridge_flow_regularity: number; // 0-1 scale
  
  // Minutiae features
  minutiae_count_value: number; // Estimated count (10-60)
  bifurcation_ratio: number; // Ratio of bifurcations to endings
  
  // Quality metrics
  image_clarity: number; // 0-1 scale
  contrast_level: number; // 0-1 scale
  
  // Geometric features
  core_present: boolean;
  delta_count: number; // 0, 1, or 2
  ridge_curvature: number; // 0-1 scale (0=straight, 1=highly curved)
  
  // Texture features
  texture_uniformity: number; // 0-1 scale
  skin_condition_score: number; // 0-1 scale (affects age prediction)
}

export interface FeatureExtractionResult {
  features: ExtractedFeatures;
  raw_analysis: string;
}

export async function extractFeatures(imageUrl: string, apiKey: string): Promise<FeatureExtractionResult> {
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
          content: `You are a fingerprint biometric feature extraction system. Analyze the fingerprint image and extract precise numerical features for machine learning classification.

Extract these features with exact numerical values:

1. pattern_type_code: 0 for Arch (plain/tented), 1 for Loop (ulnar/radial), 2 for Whorl (plain/central pocket/double loop)
2. pattern_subtype_code: 0-2 for subtypes within each main type
3. ridge_density_value: Count ridges crossing a 5mm line (typical range 8-18)
4. ridge_flow_regularity: 0.0-1.0 (how regular/parallel the ridges are)
5. minutiae_count_value: Estimate total minutiae points (typical 15-50)
6. bifurcation_ratio: Ratio of bifurcations to ridge endings (0.3-0.7 typical)
7. image_clarity: 0.0-1.0 (sharpness and definition)
8. contrast_level: 0.0-1.0 (ridge-valley contrast)
9. core_present: true/false
10. delta_count: 0, 1, or 2
11. ridge_curvature: 0.0-1.0 (average curvature of ridges)
12. texture_uniformity: 0.0-1.0 (consistency of ridge pattern)
13. skin_condition_score: 0.0-1.0 (1.0 = young/healthy skin, lower = aged/worn)

Be precise and consistent. These values will be used for Random Forest classification.`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract all numerical features from this fingerprint image for ML classification."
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
            name: "extract_features",
            description: "Return extracted fingerprint features",
            parameters: {
              type: "object",
              properties: {
                pattern_type_code: { type: "number", minimum: 0, maximum: 2 },
                pattern_subtype_code: { type: "number", minimum: 0, maximum: 2 },
                ridge_density_value: { type: "number", minimum: 5, maximum: 20 },
                ridge_flow_regularity: { type: "number", minimum: 0, maximum: 1 },
                minutiae_count_value: { type: "number", minimum: 10, maximum: 60 },
                bifurcation_ratio: { type: "number", minimum: 0.2, maximum: 0.8 },
                image_clarity: { type: "number", minimum: 0, maximum: 1 },
                contrast_level: { type: "number", minimum: 0, maximum: 1 },
                core_present: { type: "boolean" },
                delta_count: { type: "number", minimum: 0, maximum: 2 },
                ridge_curvature: { type: "number", minimum: 0, maximum: 1 },
                texture_uniformity: { type: "number", minimum: 0, maximum: 1 },
                skin_condition_score: { type: "number", minimum: 0, maximum: 1 }
              },
              required: [
                "pattern_type_code", "pattern_subtype_code", "ridge_density_value",
                "ridge_flow_regularity", "minutiae_count_value", "bifurcation_ratio",
                "image_clarity", "contrast_level", "core_present", "delta_count",
                "ridge_curvature", "texture_uniformity", "skin_condition_score"
              ],
              additionalProperties: false
            }
          }
        }
      ],
      tool_choice: { type: "function", function: { name: "extract_features" } }
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Feature extraction failed:", errorText);
    throw new Error("Feature extraction failed");
  }

  const data = await response.json();
  const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
  
  if (!toolCall?.function?.arguments) {
    throw new Error("Invalid feature extraction response");
  }

  const features = JSON.parse(toolCall.function.arguments) as ExtractedFeatures;
  
  return {
    features,
    raw_analysis: JSON.stringify(features)
  };
}
