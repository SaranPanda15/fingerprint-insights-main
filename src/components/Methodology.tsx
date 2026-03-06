import { Scan, Layers, Cpu, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: Scan,
    step: "01",
    title: "Image Acquisition",
    description: "High-resolution fingerprint samples are captured using optical or capacitive sensors ensuring quality input for analysis."
  },
  {
    icon: Layers,
    step: "02",
    title: "Preprocessing",
    description: "Images undergo enhancement, noise reduction, binarization, and segmentation to isolate ridge patterns for feature extraction."
  },
  {
    icon: Cpu,
    step: "03",
    title: "Feature Extraction",
    description: "Extract minutiae points, ridge density, texture descriptors, and dermatoglyphic characteristics using advanced algorithms."
  },
  {
    icon: BarChart3,
    step: "04",
    title: "ML Classification",
    description: "Deep learning models analyze extracted features to predict blood group, diabetes status, age group, and gender."
  }
];

const Methodology = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-10"
        style={{ background: "var(--gradient-primary)" }}
      />
      
      <div className="container relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Research <span className="gradient-text">Methodology</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Our systematic approach combines image processing techniques with 
            state-of-the-art machine learning for accurate multi-factor prediction.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[calc(50%+40px)] w-[calc(100%-80px)] h-0.5 bg-gradient-to-r from-primary/30 to-secondary/30" />
              )}
              
              <div className="relative flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center border border-primary/20">
                    <step.icon className="w-10 h-10 text-primary" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    {step.step}
                  </div>
                </div>
                
                <h3 className="font-display text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Methodology;
