import { Hero } from "@/components/sections/hero";
import { StatementMarquee } from "@/components/sections/statement-marquee";
import { ServicesOverview } from "@/components/sections/services-overview";
import { Capabilities } from "@/components/sections/capabilities";
import { Stats } from "@/components/sections/stats";
import { Process } from "@/components/sections/process";
import { Testimonials } from "@/components/sections/testimonials";
import { Faq } from "@/components/sections/faq";
import { Cta } from "@/components/sections/cta";
import { TechMarquee } from "@/components/sections/tech-marquee";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatementMarquee />
      <ServicesOverview />
      <Capabilities />
      <div className="py-10">
        <Stats />
      </div>
      <Process />
      <Testimonials />
      <div className="py-8">
        <TechMarquee />
      </div>
      <Faq />
      <Cta />
    </>
  );
}
