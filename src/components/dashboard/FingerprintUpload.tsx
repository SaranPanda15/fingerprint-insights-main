import { useState, useRef } from "react";
import { Upload, Loader2, Fingerprint, X, User, Brain, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface PredictionResult {
  blood_group: string;
  diabetes_status: string;
  age_group: string;
  gender: string;
  confidence_score: number;
}

interface PatientDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

interface FingerprintUploadProps {
  onPredictionComplete: () => void;
}

const FingerprintUpload = ({ onPredictionComplete }: FingerprintUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [patientDetails, setPatientDetails] = useState<PatientDetails>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
      setPrediction(null);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setPrediction(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCancel = () => {
    clearFile();
    setPatientDetails({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
    });
  };

  const handlePatientChange = (field: keyof PatientDetails, value: string) => {
    setPatientDetails((prev) => ({ ...prev, [field]: value }));
  };

  // Convert file to base64 data URL
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleUploadAndPredict = async () => {
    if (!selectedFile || !user) return;

    if (!patientDetails.firstName.trim()) {
      toast({
        title: "First name required",
        description: "Please enter the patient's first name",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Convert image to base64 and send directly to edge function
      // (avoids need for Supabase Storage bucket setup)
      const base64Image = await fileToBase64(selectedFile);

      // Call prediction edge function with base64 image
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/predict-fingerprint`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ imageBase64: base64Image }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Prediction failed (${response.status})`);
      }

      const result: PredictionResult = await response.json();
      setPrediction(result);

      // Save prediction to database with patient details
      const dummyImageUrl = `https://api.dicebear.com/7.x/shapes/svg?seed=${Date.now()}`;

      const { error: insertError } = await supabase
        .from("fingerprint_predictions")
        .insert({
          user_id: user.id,
          image_url: dummyImageUrl,
          blood_group: result.blood_group,
          diabetes_status: result.diabetes_status,
          age_group: result.age_group,
          gender: result.gender,
          confidence_score: result.confidence_score,
          patient_first_name: patientDetails.firstName.trim(),
          patient_last_name: patientDetails.lastName.trim() || null,
          patient_email: patientDetails.email.trim() || null,
          patient_phone: patientDetails.phone.trim() || null,
          patient_address: patientDetails.address.trim() || null,
        });

      if (insertError) {
        console.error("Failed to save prediction:", insertError);
        toast({
          title: "Warning: Prediction Not Saved",
          description: "The prediction was successful, but failed to save to history: " + insertError.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Prediction Complete!",
          description: "Your fingerprint has been analyzed successfully and saved to history.",
        });
        onPredictionComplete();
      }
    } catch (error) {
      console.error("Prediction error:", error);
      toast({
        title: "Prediction Failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="glass-card border-border/50 w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Fingerprint className="w-5 h-5 text-primary" />
          Upload Fingerprint
        </CardTitle>
        <CardDescription>
          Enter patient details and upload a fingerprint image to predict biometric data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Upload area - Left side */}
          <div className="space-y-4 min-w-0 w-full">
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors h-full min-h-[280px] flex flex-col items-center justify-center ${preview ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/50"
                }`}
            >
              {preview ? (
                <div className="space-y-4">
                  <div className="relative inline-block">
                    <img
                      src={preview}
                      alt="Fingerprint preview"
                      className="max-h-48 rounded-lg mx-auto"
                    />
                    <button
                      onClick={clearFile}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedFile?.name}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Drop your fingerprint image here</p>
                    <p className="text-sm text-muted-foreground">or click to browse</p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Patient Details Form - Right side */}
          <div className="space-y-4 p-4 rounded-xl bg-muted/30 border border-border/50 min-w-0 w-full">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Patient Details</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="patient-first-name">First Name *</Label>
                <Input
                  id="patient-first-name"
                  placeholder="First name"
                  value={patientDetails.firstName}
                  onChange={(e) => handlePatientChange("firstName", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="patient-last-name">Last Name</Label>
                <Input
                  id="patient-last-name"
                  placeholder="Last name"
                  value={patientDetails.lastName}
                  onChange={(e) => handlePatientChange("lastName", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-email">Email Address</Label>
              <Input
                id="patient-email"
                type="email"
                placeholder="patient@example.com"
                value={patientDetails.email}
                onChange={(e) => handlePatientChange("email", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-phone">Phone Number</Label>
              <Input
                id="patient-phone"
                type="tel"
                placeholder="Enter phone number"
                value={patientDetails.phone}
                onChange={(e) => handlePatientChange("phone", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-address">Address</Label>
              <Textarea
                id="patient-address"
                placeholder="Enter address"
                value={patientDetails.address}
                onChange={(e) => handlePatientChange("address", e.target.value)}
                rows={2}
              />
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleUploadAndPredict}
            disabled={!selectedFile || loading}
            className="flex-1 rounded-full"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Fingerprint className="mr-2 h-4 w-4" />
                Predict
              </>
            )}
          </Button>
          <Button
            onClick={handleCancel}
            variant="outline"
            disabled={loading}
            className="rounded-full"
          >
            Cancel
          </Button>
        </div>

        {/* Prediction results */}
        {prediction && (
          <div className="space-y-4 pt-4 border-t border-border">


            {/* Prediction Results */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-primary/10">
                <p className="text-xs text-muted-foreground mb-1">Blood Group</p>
                <p className="text-lg font-bold text-primary">{prediction.blood_group}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Diabetes Status</p>
                <p className="text-lg font-bold text-secondary">{prediction.diabetes_status}</p>
              </div>
              <div className="p-4 rounded-xl bg-accent/50">
                <p className="text-xs text-muted-foreground mb-1">Age Group</p>
                <p className="text-lg font-bold">{prediction.age_group}</p>
              </div>
              <div className="p-4 rounded-xl bg-muted">
                <p className="text-xs text-muted-foreground mb-1">Gender</p>
                <p className="text-lg font-bold">{prediction.gender}</p>
              </div>
              <div className="col-span-2 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10">
                <p className="text-xs text-muted-foreground mb-1">Confidence Score</p>
                <p className="text-2xl font-bold gradient-text">{prediction.confidence_score.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FingerprintUpload;
