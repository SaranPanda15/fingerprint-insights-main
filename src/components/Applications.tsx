import { Building2, Stethoscope, Shield, Microscope } from "lucide-react";

const applications = [
  {
    icon: Stethoscope,
    title: "Healthcare Screening",
    description: "Rapid, non-invasive preliminary health assessment to complement conventional laboratory tests."
  },
  {
    icon: Shield,
    title: "Forensic Analysis",
    description: "Support criminal investigations with demographic prediction from fingerprint evidence."
  },
  {
    icon: Building2,
    title: "Access Control",
    description: "Enhanced biometric security with additional physiological verification layers."
  },
  {
    icon: Microscope,
    title: "Research Applications",
    description: "Advance dermatoglyphic studies and explore fingerprint-phenotype correlations."
  }
];

const Applications = () => {
  return (
    <section className="py-24">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Practical <span className="gradient-text">Applications</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            A low-cost, contact-based screening tool with applications across 
            healthcare, forensics, and biometric security domains.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {applications.map((app, index) => (
            <div
              key={index}
              className="flex gap-5 p-6 rounded-2xl border border-border bg-card hover:bg-muted/50 transition-colors duration-300"
            >
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <app.icon className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold mb-2">{app.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {app.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Applications;
