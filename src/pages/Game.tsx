import { Gamepad2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";

/**
 * Placeholder for the upcoming TCA game. Monetisation (via the same Razorpay
 * integration used elsewhere) is planned for a later release.
 */
const Game = () => (
  <div className="min-h-screen bg-neo-base overflow-x-hidden md:flex md:flex-col">
    <SEO
      {...routeSeo("/game")}
    />
    <Navbar />
    <main className="md:flex-1">
      <SectionWrapper className="pt-32 md:pt-32 md:pb-20 max-md:pt-[4.5rem]">
        <div className="max-w-2xl mx-auto text-center max-md:text-left">
          <AnimatedHeading as="h1" className="text-neo-fg mb-4 max-md:mb-1.5">
            Padre's <span className="text-gradient">Sliver Search</span>
          </AnimatedHeading>
          <p className="text-neo-muted text-lg mb-6 max-md:mb-4 max-md:text-[0.95rem] max-md:leading-normal">
            A brand-new game from The Consistent Academy.
          </p>
          <NeumorphicCard className="p-8 md:rounded-xl max-md:p-4 max-sm:p-4">
            <Gamepad2 size={40} aria-hidden="true" className="mx-auto mb-3 text-neo-accent max-md:hidden" />
            <p className="inline-flex items-center gap-2 text-primary-dark font-bold text-xl max-md:text-base">
              Coming soon
            </p>
            <p className="text-neo-muted text-base mt-1 max-md:text-sm">
              We're putting the finishing touches on it. Check back shortly!
            </p>
          </NeumorphicCard>
        </div>
      </SectionWrapper>
    </main>
    <Footer />
  </div>
);

export default Game;
