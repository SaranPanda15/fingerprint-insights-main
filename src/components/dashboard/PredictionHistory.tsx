import { useState, useEffect } from "react";
import { Download, Trash2, Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";

interface Prediction {
  id: string;
  image_url: string;
  blood_group: string;
  diabetes_status: string;
  age_group: string;
  gender: string;
  confidence_score: number;
  created_at: string;
  isBookmarked?: boolean;
  patient_first_name: string | null;
  patient_last_name: string | null;
  patient_email: string | null;
  patient_phone: string | null;
  patient_address: string | null;
}

interface PredictionHistoryProps {
  refreshTrigger: number;
}

const PredictionHistory = ({ refreshTrigger }: PredictionHistoryProps) => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchPredictions = async () => {
    if (!user) return;

    try {
      const { data: predictionsData, error: predictionsError } = await supabase
        .from("fingerprint_predictions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (predictionsError) throw predictionsError;

      const { data: bookmarksData } = await supabase
        .from("bookmarks")
        .select("prediction_id")
        .eq("user_id", user.id);

      const bookmarkedIds = new Set(bookmarksData?.map((b) => b.prediction_id) || []);

      const predictionsWithBookmarks = (predictionsData || []).map((p) => ({
        ...p,
        isBookmarked: bookmarkedIds.has(p.id),
      }));

      setPredictions(predictionsWithBookmarks);
    } catch (error) {
      console.error("Failed to fetch predictions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [user, refreshTrigger]);

  const toggleBookmark = async (prediction: Prediction) => {
    if (!user) return;

    try {
      if (prediction.isBookmarked) {
        await supabase
          .from("bookmarks")
          .delete()
          .eq("user_id", user.id)
          .eq("prediction_id", prediction.id);
        
        toast({ title: "Bookmark removed" });
      } else {
        await supabase
          .from("bookmarks")
          .insert({ user_id: user.id, prediction_id: prediction.id });
        
        toast({ title: "Bookmarked!" });
      }

      fetchPredictions();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update bookmark",
        variant: "destructive",
      });
    }
  };

  const deletePrediction = async (id: string) => {
    try {
      await supabase.from("fingerprint_predictions").delete().eq("id", id);
      toast({ title: "Prediction deleted" });
      fetchPredictions();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete prediction",
        variant: "destructive",
      });
    }
  };

  const downloadPDF = (prediction: Prediction) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("FP-Predict Report", 20, 25);
    
    // Reset text color
    doc.setTextColor(0, 0, 0);
    
    // Report info
    doc.setFontSize(12);
    doc.text(`Report ID: ${prediction.id.slice(0, 8)}`, 20, 55);
    doc.text(`Date: ${new Date(prediction.created_at).toLocaleDateString()}`, 20, 65);
    
    // Patient details section
    let yPos = 85;
    if (prediction.patient_first_name) {
      doc.setFontSize(16);
      doc.text("Patient Information", 20, yPos);
      yPos += 12;
      
      doc.setFontSize(12);
      const patientName = [prediction.patient_first_name, prediction.patient_last_name].filter(Boolean).join(" ");
      doc.text(`Name: ${patientName}`, 20, yPos);
      yPos += 8;
      
      if (prediction.patient_email) {
        doc.text(`Email: ${prediction.patient_email}`, 20, yPos);
        yPos += 8;
      }
      if (prediction.patient_phone) {
        doc.text(`Phone: ${prediction.patient_phone}`, 20, yPos);
        yPos += 8;
      }
      if (prediction.patient_address) {
        doc.text(`Address: ${prediction.patient_address}`, 20, yPos);
        yPos += 8;
      }
      yPos += 10;
    }
    
    // Results section
    doc.setFontSize(18);
    doc.text("Prediction Results", 20, yPos);
    yPos += 15;
    
    doc.setFontSize(14);
    const results = [
      ["Blood Group", prediction.blood_group],
      ["Diabetes Status", prediction.diabetes_status],
      ["Age Group", prediction.age_group],
      ["Gender", prediction.gender],
      ["Confidence Score", `${prediction.confidence_score.toFixed(1)}%`],
    ];

    results.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, 20, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(value, 80, yPos);
      yPos += 12;
    });

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text("Generated by FP-Predict - Fingerprint Prediction System", 20, 280);

    doc.save(`fingerprint-report-${prediction.id.slice(0, 8)}.pdf`);
    
    toast({ title: "Report downloaded!" });
  };

  if (loading) {
    return (
      <Card className="glass-card border-border/50">
        <CardContent className="py-8 text-center text-muted-foreground">
          Loading predictions...
        </CardContent>
      </Card>
    );
  }

  if (predictions.length === 0) {
    return (
      <Card className="glass-card border-border/50">
        <CardContent className="py-8 text-center text-muted-foreground">
          No predictions yet. Upload a fingerprint to get started!
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-border/50">
      <CardHeader>
        <CardTitle>Prediction History</CardTitle>
        <CardDescription>View and manage your fingerprint analysis results</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {predictions.map((prediction) => (
            <div
              key={prediction.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
            >
              <img
                src={prediction.image_url}
                alt="Fingerprint"
                className="w-16 h-16 rounded-lg object-cover"
              />
              
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Blood Group</p>
                  <p className="font-semibold">{prediction.blood_group}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Diabetes</p>
                  <p className="font-semibold">{prediction.diabetes_status}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Age Group</p>
                  <p className="font-semibold">{prediction.age_group}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Gender</p>
                  <p className="font-semibold">{prediction.gender}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleBookmark(prediction)}
                  className={prediction.isBookmarked ? "text-primary" : ""}
                >
                  {prediction.isBookmarked ? (
                    <BookmarkCheck className="w-4 h-4" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => downloadPDF(prediction)}
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deletePrediction(prediction.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PredictionHistory;
