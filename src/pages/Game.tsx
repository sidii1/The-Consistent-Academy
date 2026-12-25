import { Gamepad2, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { AnimatedHeading, AnimatedText } from "@/components/ui/animated-text";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";

/**
 * Placeholder for the upcoming TCA game. Monetisation (via the same Razorpay
 * integration used elsewhere) is planned for a later release.
 */
const Game = () => (
  <div className="min-h-screen bg-neo-base overflow-x-hidden">
    <SEO
      {...routeSeo("/game")}
    />
    <Navbar />
    <main>
      <SectionWrapper className="pt-32 md:pt-36 max-md:pt-[4.5rem]">
        <div className="max-w-2xl mx-auto text-center max-md:text-left">
          <AnimatedHeading className="text-neo-fg mb-4 max-md:mb-1.5">
            Padre's <span className="text-gradient">Sliver Search</span>
          </AnimatedHeading>
          <AnimatedText className="text-neo-muted text-lg mb-10 max-md:mb-4 max-md:text-[0.95rem] max-md:leading-normal">
            A brand-new game from The Consistent Academy.
          </AnimatedText>
          <NeumorphicCard className="p-10 max-md:p-4 max-sm:p-4">
            <div className="neo-inset rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-5 max-md:hidden">
              <Gamepad2 size={36} className="text-neo-accent" />
            </div>
            <p className="inline-flex items-center gap-2 text-primary-dark font-bold uppercase tracking-widest text-sm max-md:text-base max-md:normal-case max-md:tracking-normal">
              <Sparkles size={14} className="max-md:hidden" /> Coming soon
            </p>
            <p className="text-neo-muted text-sm mt-3 max-md:mt-1">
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
