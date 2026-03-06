import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Bookmark, BookmarkX, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";
import {
  fetchBookmarkedPredictions,
  removeBookmarkById,
  type Prediction,
} from "@/lib/localStore";

interface BookmarkedItem {
  id: string;
  prediction_id: string;
  created_at: string;
  fingerprint_predictions: Prediction;
}

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const loadBookmarks = () => {
    if (!user) return;
    const data = fetchBookmarkedPredictions(user.id);
    setBookmarks(data);
    setLoading(false);
  };

  useEffect(() => {
    loadBookmarks();
  }, [user]);

  const removeBookmark = (bookmarkId: string) => {
    removeBookmarkById(bookmarkId);
    toast({ title: "Bookmark removed" });
    loadBookmarks();
  };

  const downloadPDF = (prediction: Prediction) => {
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

    // Patient details
    let yPos = 70;
    if (prediction.patient_first_name) {
      doc.setFontSize(14);
      doc.text("Patient Information", 20, yPos);
      yPos += 10;
      doc.setFontSize(12);
      const name = [prediction.patient_first_name, prediction.patient_last_name].filter(Boolean).join(" ");
      doc.text(`Name: ${name}`, 20, yPos);
      yPos += 8;
      if (prediction.patient_email) { doc.text(`Email: ${prediction.patient_email}`, 20, yPos); yPos += 8; }
      if (prediction.patient_phone) { doc.text(`Phone: ${prediction.patient_phone}`, 20, yPos); yPos += 8; }
      if (prediction.patient_address) { doc.text(`Address: ${prediction.patient_address}`, 20, yPos); yPos += 8; }
      yPos += 5;
    }

    doc.setFontSize(18);
    doc.text("Prediction Results", 20, yPos);
    yPos += 12;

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
              <p className="text-sm text-muted-foreground mt-1">
                Bookmark predictions from your dashboard to save them here
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {bookmarks.map((bookmark) => {
              const p = bookmark.fingerprint_predictions;
              return (
                <Card key={bookmark.id} className="glass-card border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={p.image_url}
                        alt="Fingerprint"
                        className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        {p.patient_first_name && (
                          <p className="text-sm font-semibold text-primary mb-1">
                            {[p.patient_first_name, p.patient_last_name].filter(Boolean).join(" ")}
                          </p>
                        )}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Blood Group</p>
                            <p className="font-semibold text-primary">{p.blood_group}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Diabetes</p>
                            <p className="font-semibold">{p.diabetes_status}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Age Group</p>
                            <p className="font-semibold">{p.age_group}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Gender</p>
                            <p className="font-semibold">{p.gender}</p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(p.created_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => downloadPDF(p)}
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
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Bookmarks;
