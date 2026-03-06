import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Capabilities from "@/components/Capabilities";
import Methodology from "@/components/Methodology";
import Results from "@/components/Results";
import Applications from "@/components/Applications";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Capabilities />
        <section id="methodology">
          <Methodology />
        </section>
        <section id="results">
          <Results />
        </section>
        <section id="applications">
          <Applications />
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
