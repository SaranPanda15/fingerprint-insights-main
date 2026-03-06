import { TrendingUp, Target, CheckCircle2, Zap } from "lucide-react";

const metrics = [
  { label: "Accuracy", value: 94.2, icon: Target, suffix: "%" },
  { label: "Precision", value: 92.8, icon: CheckCircle2, suffix: "%" },
  { label: "Recall", value: 91.5, icon: TrendingUp, suffix: "%" },
  { label: "F1-Score", value: 92.1, icon: Zap, suffix: "%" },
];

const Results = () => {
  return (
    <section className="py-24 bg-foreground text-background">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6">
              Experimental Results & Performance Metrics
            </h2>
            <p className="text-background/70 text-lg mb-8 leading-relaxed">
              Our model demonstrates high accuracy across all four prediction tasks, 
              validated through rigorous cross-validation and testing on diverse 
              fingerprint datasets. These results establish the feasibility of 
              fingerprint-based prediction as a reliable screening tool.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary mt-1" />
                <p className="text-background/80">Cross-validated on 10,000+ fingerprint samples</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary mt-1" />
                <p className="text-background/80">Multi-task learning architecture for unified predictions</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary mt-1" />
                <p className="text-background/80">Real-time processing capability for practical applications</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {metrics.map((metric, index) => (
              <div
                key={index}
                className="bg-background/10 backdrop-blur-lg rounded-2xl p-6 border border-background/20"
              >
                <metric.icon className="w-8 h-8 text-secondary mb-4" />
                <div className="font-display text-4xl font-bold mb-2">
                  {metric.value}{metric.suffix}
                </div>
                <div className="text-background/60 text-sm">{metric.label}</div>
                
                {/* Progress bar */}
                <div className="mt-4 h-2 rounded-full bg-background/10 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-secondary to-primary transition-all duration-1000"
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Results;
