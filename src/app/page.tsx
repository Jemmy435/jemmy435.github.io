import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { PipelineDemo } from "@/components/PipelineDemo";
import { WorkSection } from "@/components/WorkSection";
import { SecurityProgram } from "@/components/SecurityProgram";
import { Timeline } from "@/components/Timeline";
import { Certifications } from "@/components/Certifications";
import { Skills } from "@/components/Skills";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ScrollConduit } from "@/components/ScrollConduit";

export default function Home() {
  return (
    <div id="top">
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" className="relative">
        <Hero />
        <div className="wrap ship">
          <PipelineDemo />
        </div>
        <WorkSection />
        <SecurityProgram />
        <Timeline />
        <Certifications />
        <Skills />
        <Contact />
        <ScrollConduit />
      </main>
      <Footer />
    </div>
  );
}
