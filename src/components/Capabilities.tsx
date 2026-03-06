import { Droplets, Activity, Calendar, UserCheck } from "lucide-react";

const capabilities = [
  {
    icon: Droplets,
    title: "Blood Group Prediction",
    description: "Analyze dermatoglyphic patterns to predict ABO blood group classification with high accuracy using ridge pattern analysis.",
    color: "hsl(0, 80%, 55%)",
    stats: "8 Blood Types"
  },
  {
    icon: Activity,
    title: "Diabetes Screening",
    description: "Non-invasive diabetes status detection through minutiae distribution and texture descriptor analysis from fingerprint samples.",
    color: "hsl(175, 70%, 45%)",
    stats: "Clinical Detection"
  },
  {
    icon: Calendar,
    title: "Age Group Analysis",
    description: "Determine age groups by examining ridge density patterns and dermatoglyphic characteristics that change over time.",
    color: "hsl(45, 90%, 50%)",
    stats: "5 Age Groups"
  },
  {
    icon: UserCheck,
    title: "Gender Classification",
    description: "Identify gender through fingerprint analysis leveraging physiological differences in ridge patterns and density.",
    color: "hsl(280, 70%, 55%)",
    stats: "Binary Classification"
  }
];

const Capabilities = () => {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Multi-Factor <span className="gradient-text">Prediction</span> Capabilities
          </h2>
          <p className="text-muted-foreground text-lg">
            Our unified model leverages advanced deep learning to predict multiple 
            physiological and demographic factors from a single fingerprint scan.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {capabilities.map((cap, index) => (
            <div
              key={index}
              className="group glass-card rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: `${cap.color}20` }}
              >
                <cap.icon className="w-7 h-7" style={{ color: cap.color }} />
              </div>
              
              <h3 className="font-display text-xl font-semibold mb-3">{cap.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {cap.description}
              </p>
              
              <div className="pt-4 border-t border-border">
                <span className="text-xs font-medium text-primary">{cap.stats}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Capabilities;
