/// <reference lib="esnext" />
/// <reference lib="dom" />
/// <reference types="deno" />
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getEnhancedAIPrediction, EnhancedAIPrediction } from "./enhanced-ai-predictor.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface PredictionResponse {
  blood_group: string;
  diabetes_status: string;
  age_group: string;
  gender: string;
  confidence_score: number;
}

// Validate image is a fingerprint (basic check via AI)
async function validateFingerprint(imageUrl: string, apiKey: string): Promise<{ valid: boolean; quality: string; message?: string }> {
  try {
    // Use Native Gemini API instead of OpenAI-compatible layer to avoid 404 routing issues
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: "You are a fingerprint image validator. Determine if the image is a valid fingerprint and assess its quality." },
              { text: "Is this image a valid fingerprint? Assess the image quality for fingerprint analysis." },
              // Note: Gemini native API handles base64 images differently than OpenAI URL format
              // If it's a data URL, we need to extract the base64 part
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
          response_schema: {
            type: "object",
            properties: {
              is_fingerprint: { type: "boolean" },
              quality: { type: "string", enum: ["Excellent", "Good", "Fair", "Poor"] },
              message: { type: "string" }
            },
            required: ["is_fingerprint", "quality", "message"]
          }
        }
      }),
    });

    if (!response.ok) {
      // If validation fails, proceed anyway with a warning
      return { valid: true, quality: "Unknown" };
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      return { valid: true, quality: "Unknown" };
    }

    const result = JSON.parse(content);
    return {
      valid: result.is_fingerprint,
      quality: result.quality,
      message: result.message
    };
  } catch (error) {
    console.error("Validation error:", error);
    // Proceed with analysis if validation fails
    return { valid: true, quality: "Unknown" };
  }
}

serve(async (req: { method: string; json: () => any; }) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { imageUrl, imageBase64 } = body;

    // Accept either a URL or a base64 data URL
    const imageSource = imageBase64 || imageUrl;

    if (!imageSource) {
      return new Response(
        JSON.stringify({ error: "Image URL or base64 image data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    console.log("Starting Enhanced Multi-Pass AI Fingerprint Analysis...");

    // Step 1: Validate the image is a fingerprint (Bypassed to save API requests and prevent Rate Limiting)
    console.log("Step 1: Skipped validation to save API requests.");
    const validation = { valid: true, quality: "Good", message: "" };

    // if (!validation.valid) {
    //   );
    // }

    // if (validation.quality === "Poor") {
    //   return new Response(
    //     JSON.stringify({
    //       error: "Image quality is too low for accurate prediction. Please upload a clearer fingerprint image.",
    //       quality: validation.quality
    //     }),
    //     { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    //   );
    // }

    // Step 2: Run enhanced multi-pass AI analysis
    console.log("Step 2: Running specialized AI analysis for each biometric marker...");
    const prediction = await getEnhancedAIPrediction(imageSource, GEMINI_API_KEY);
    console.log("Enhanced AI Prediction complete:", prediction);

    // Adjust confidence based on image quality
    let adjustedConfidence = prediction.confidence;
    if (validation.quality === "Excellent") {
      adjustedConfidence = Math.min(95, adjustedConfidence + 5);
    } else if (validation.quality === "Fair") {
      adjustedConfidence = Math.max(65, adjustedConfidence - 5);
    }

    // Build response
    const response: PredictionResponse = {
      blood_group: prediction.blood_group,
      diabetes_status: prediction.diabetes_status,
      age_group: prediction.age_group,
      gender: prediction.gender,
      confidence_score: adjustedConfidence
    };

    console.log("Analysis complete. Confidence:", adjustedConfidence + "%");

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Prediction error:", error);

    // Handle rate limiting
    if (error instanceof Error && error.message.includes("429")) {
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (error instanceof Error && error.message.includes("402")) {
      return new Response(
        JSON.stringify({ error: "Service temporarily unavailable. Please try again later." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Prediction failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
