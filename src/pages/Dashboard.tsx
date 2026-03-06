import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import FingerprintUpload from "@/components/dashboard/FingerprintUpload";
import PredictionHistory from "@/components/dashboard/PredictionHistory";
import { useAuth } from "@/contexts/AuthContext";
import { Activity, Fingerprint, FileText, Brain } from "lucide-react";

const Dashboard = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { profile } = useAuth();

  const handlePredictionComplete = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const stats = [
    { icon: Fingerprint, label: "Blood Types", value: "8", color: "bg-primary/10 text-primary" },
    { icon: Activity, label: "Diabetes Detection", value: "Active", color: "bg-secondary/30 text-secondary" },
    { icon: FileText, label: "Age Groups", value: "5", color: "bg-accent/50 text-accent-foreground" },
    { icon: Brain, label: "Gender Prediction", value: "ML", color: "bg-muted text-muted-foreground" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold">
            Welcome back, {profile?.name?.split(" ")[0] || "User"}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload a fingerprint image to analyze and predict biometric data
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="glass-card rounded-xl p-4 flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="space-y-8">
          <FingerprintUpload onPredictionComplete={handlePredictionComplete} />
          <PredictionHistory refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
