import StackStory from "@/components/pages/StackStory";
import Projects from "@/components/pages/Projects";
import Experience from "@/components/pages/ExperienceProfiss";
import Education from "@/components/pages/Education";
import Depoiment from "@/components/pages/Depoiment";
import Opportunity from "@/components/pages/Opportunity";
import Footer from "@/components/pages/Footer";

export default function Home() {
  return (
    <>
      <StackStory />
      <Projects />
      <Experience />
      <Education />
      <Depoiment />
      <Opportunity />
      <Footer />
    </>
  );
}
