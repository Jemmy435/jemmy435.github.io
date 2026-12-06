import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { PipelineDemo } from "@/components/PipelineDemo";
import { WorkSection } from "@/components/WorkSection";
import { SecurityProgram } from "@/components/SecurityProgram";
import { Timeline } from "@/components/Timeline";
import { Skills } from "@/components/Skills";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ScrollSpin } from "@/components/ScrollSpin";

export default function Home() {
  return (
    <div id="top">
      <a className="skip" href="#main">Skip to content</a>
      <ScrollSpin />
      <Nav />
      <main id="main">
        <Hero />
        <div className="wrap ship">
          <PipelineDemo />
        </div>
        <WorkSection />
        <SecurityProgram />
        <Timeline />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
