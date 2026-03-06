import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Download, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { jsPDF } from "jspdf";
import { fetchPredictionsByUser, type Prediction } from "@/lib/localStore";

const Reports = () => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    const data = fetchPredictionsByUser(user.id);
    setPredictions(data);
    setLoading(false);
  }, [user]);

  const downloadAllReports = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("FP-Predict - All Reports", 20, 25);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 55);
    doc.text(`Total Reports: ${predictions.length}`, 20, 65);

    let yPos = 85;
    predictions.forEach((p, index) => {
      if (yPos > 220) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`Report #${index + 1}`, 20, yPos);
      yPos += 8;

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      // Patient details
      if (p.patient_first_name) {
        const patientName = [p.patient_first_name, p.patient_last_name].filter(Boolean).join(" ");
        doc.text(`Patient: ${patientName}`, 20, yPos);
        yPos += 6;
        if (p.patient_email) {
          doc.text(`Email: ${p.patient_email}`, 20, yPos);
          yPos += 6;
        }
        if (p.patient_phone) {
          doc.text(`Phone: ${p.patient_phone}`, 20, yPos);
          yPos += 6;
        }
        if (p.patient_address) {
          doc.text(`Address: ${p.patient_address}`, 20, yPos);
          yPos += 6;
        }
      }

      doc.text(`Date: ${new Date(p.created_at).toLocaleDateString()}`, 20, yPos);
      yPos += 6;
      doc.text(
        `Blood: ${p.blood_group} | Diabetes: ${p.diabetes_status} | Age Group: ${p.age_group} | Gender: ${p.gender}`,
        20,
        yPos
      );
      yPos += 6;
      doc.text(`Confidence: ${p.confidence_score.toFixed(1)}%`, 20, yPos);
      yPos += 15;
    });

    doc.save("all-fingerprint-reports.pdf");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Reports</h1>
            <p className="text-muted-foreground">View all your fingerprint analysis reports</p>
          </div>
          {predictions.length > 0 && (
            <Button onClick={downloadAllReports} className="rounded-full">
              <Download className="mr-2 h-4 w-4" />
              Download All
            </Button>
          )}
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Loading reports...
            </CardContent>
          </Card>
        ) : predictions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No reports yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Upload and analyze a fingerprint from the Dashboard to generate reports
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {predictions.map((prediction, index) => (
              <Card key={prediction.id} className="glass-card border-border/50">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Report #{predictions.length - index}
                      </CardTitle>
                      <CardDescription>
                        {new Date(prediction.created_at).toLocaleString()}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Patient Details */}
                  {prediction.patient_first_name && (
                    <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-primary" />
                        <span className="font-semibold text-sm">Patient Details</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">Name</p>
                          <p className="font-medium">
                            {[prediction.patient_first_name, prediction.patient_last_name]
                              .filter(Boolean)
                              .join(" ")}
                          </p>
                        </div>
                        {prediction.patient_email && (
                          <div>
                            <p className="text-xs text-muted-foreground">Email</p>
                            <p className="font-medium">{prediction.patient_email}</p>
                          </div>
                        )}
                        {prediction.patient_phone && (
                          <div>
                            <p className="text-xs text-muted-foreground">Phone</p>
                            <p className="font-medium">{prediction.patient_phone}</p>
                          </div>
                        )}
                        {prediction.patient_address && (
                          <div className="col-span-2 sm:col-span-4">
                            <p className="text-xs text-muted-foreground">Address</p>
                            <p className="font-medium">{prediction.patient_address}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Prediction Results */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Blood Group</p>
                      <p className="font-semibold text-primary">{prediction.blood_group}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Diabetes</p>
                      <p className="font-semibold">{prediction.diabetes_status}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Age Group</p>
                      <p className="font-semibold">{prediction.age_group}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Predicted Gender</p>
                      <p className="font-semibold">{prediction.gender}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Confidence</p>
                      <p className="font-semibold text-secondary">
                        {prediction.confidence_score.toFixed(1)}%
                      </p>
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

export default Reports;
