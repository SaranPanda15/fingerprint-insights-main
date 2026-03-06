import { Fingerprint, Brain, Activity, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import FingerprintVisualization from "./FingerprintVisualization";
const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute inset-0 opacity-50"
        style={{ background: "var(--gradient-hero)" }}
      />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-30">
        <div 
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(hsl(var(--primary) / 0.03) 1px, transparent 1px),
              linear-gradient(90deg, hsl(var(--primary) / 0.03) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px"
          }}
        />
      </div>

      <div className="container relative z-10 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left content */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Brain className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Machine Learning Research</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
              Fingerprint-Driven{" "}
              <span className="gradient-text">Prediction</span> System
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              A non-invasive biometric system leveraging advanced image processing and 
              machine learning to predict blood group, diabetes status, age group, 
              and gender from fingerprint patterns.
            </p>

            {/* Quick stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: Fingerprint, label: "Blood Group", value: "8 Types" },
                { icon: Activity, label: "Diabetes", value: "Detection" },
                { icon: Users, label: "Age Group", value: "Analysis" },
                { icon: Brain, label: "Gender", value: "Prediction" },
              ].map((stat, index) => (
                <div 
                  key={index}
                  className="glass-card rounded-xl p-4 text-center"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <stat.icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                  <div className="text-sm font-semibold">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full px-8 glow" asChild>
                <Link to="/signup">Get Started</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8" asChild>
                <a href="#methodology">View Methodology</a>
              </Button>
            </div>
          </div>

          {/* Right - Fingerprint visualization */}
          <div className="relative h-[400px] lg:h-[500px]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-full max-w-md">
                <FingerprintVisualization />
              </div>
            </div>
            
            {/* Floating badges */}
            <div className="absolute top-10 right-10 glass-card rounded-lg px-4 py-2 animate-float">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                <span className="text-sm font-medium">AI Processing</span>
              </div>
            </div>
            
            <div 
              className="absolute bottom-20 left-5 glass-card rounded-lg px-4 py-2 animate-float"
              style={{ animationDelay: "1s" }}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium">Feature Extraction</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
