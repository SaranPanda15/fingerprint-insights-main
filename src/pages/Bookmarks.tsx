import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Bookmark, BookmarkX, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";

interface BookmarkedPrediction {
  id: string;
  prediction_id: string;
  fingerprint_predictions: {
    id: string;
    image_url: string;
    blood_group: string;
    diabetes_status: string;
    age_group: string;
    gender: string;
    confidence_score: number;
    created_at: string;
  };
}

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkedPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchBookmarks = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("bookmarks")
      .select("*, fingerprint_predictions(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setBookmarks((data as unknown as BookmarkedPrediction[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  const removeBookmark = async (bookmarkId: string) => {
    await supabase.from("bookmarks").delete().eq("id", bookmarkId);
    toast({ title: "Bookmark removed" });
    fetchBookmarks();
  };

  const downloadPDF = (prediction: BookmarkedPrediction["fingerprint_predictions"]) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("FP-Predict Report", 20, 25);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Date: ${new Date(prediction.created_at).toLocaleDateString()}`, 20, 55);
    
    doc.setFontSize(18);
    doc.text("Prediction Results", 20, 75);
    
    doc.setFontSize(14);
    const results = [
      ["Blood Group", prediction.blood_group],
      ["Diabetes Status", prediction.diabetes_status],
      ["Age Group", prediction.age_group],
      ["Gender", prediction.gender],
      ["Confidence Score", `${prediction.confidence_score.toFixed(1)}%`],
    ];

    let yPos = 90;
    results.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, 20, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(value, 80, yPos);
      yPos += 12;
    });

    doc.save(`bookmarked-report-${prediction.id.slice(0, 8)}.pdf`);
    toast({ title: "Report downloaded!" });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Bookmarks</h1>
          <p className="text-muted-foreground">Your saved fingerprint predictions</p>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Loading bookmarks...
            </CardContent>
          </Card>
        ) : bookmarks.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Bookmark className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No bookmarks yet</p>
              <p className="text-sm text-muted-foreground">
                Bookmark predictions from your dashboard to save them here
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {bookmarks.map((bookmark) => (
              <Card key={bookmark.id} className="glass-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={bookmark.fingerprint_predictions.image_url}
                      alt="Fingerprint"
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    
                    <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Blood Group</p>
                        <p className="font-semibold text-primary">
                          {bookmark.fingerprint_predictions.blood_group}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Diabetes</p>
                        <p className="font-semibold">
                          {bookmark.fingerprint_predictions.diabetes_status}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Age Group</p>
                        <p className="font-semibold">
                          {bookmark.fingerprint_predictions.age_group}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Gender</p>
                        <p className="font-semibold">
                          {bookmark.fingerprint_predictions.gender}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => downloadPDF(bookmark.fingerprint_predictions)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBookmark(bookmark.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <BookmarkX className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Bookmarks;
