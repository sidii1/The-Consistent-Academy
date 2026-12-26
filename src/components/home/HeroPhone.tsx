import { useLayoutEffect, useRef } from "react";
import EnrollNowButton from "@/components/ui/EnrollNowButton";
import CCButton from "@/components/ui/CCButton";
import { Wordmark } from "@/components/home/Wordmark";
import { spreadPhoto } from "@/lib/clayMotion";

/** The hero photo is the largest paint. React 18 only accepts the attribute in lower case. */
const HIGH_PRIORITY = { fetchpriority: "high" } as Record<string, string>;

/**
 * First screen of the landing page on phones (below 640px): a real class fills the top and
 * dissolves into the clay, then the name and the two actions. It leaves ~72px to the next
 * section, so its heading peeks in and the page reads as scrollable.
 */
export const HeroPhone = ({ startAnim }: { startAnim: boolean }) => {
  const photo = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => spreadPhoto(photo.current, startAnim), [startAnim]);

  return (
    <section id="home" className="relative flex min-h-[max(34rem,calc(100svh-4.5rem))] flex-col overflow-x-clip pb-7">
      <h1 className="sr-only">The Consistent Academy - IELTS &amp; English Learning</h1>
      <div ref={photo} className="photo-spread-y relative min-h-0 flex-1">
        <img
          src="/gallery/v15.webp"
          alt="Vidya Wankhade teaching a class of students"
          {...HIGH_PRIORITY}
          className="absolute inset-0 h-full w-full object-cover object-[82%_100%]"
        />
      </div>
      <div className="relative -mt-5 px-5">
        <Wordmark start={startAnim} sizes={["clamp(1.5rem, 9vw, 3.2rem)", "clamp(1.5rem, 15.2vw, 5.4rem)", "clamp(1.5rem, 12.4vw, 4.4rem)"]} middleClass="py-1" />
        <p className="mt-2.5 text-balance text-[1.0625rem] font-medium leading-snug text-neo-muted">
          IELTS, communication &amp; leadership training in Pune
        </p>
        <div className="mt-4 flex items-center gap-5">
          <EnrollNowButton to="/contact" aria-label="Join today" />
          {/* The C.C. Club orb is drawn at 140px; 84px here. */}
          <div className="relative h-[84px] w-[84px] shrink-0">
            <div className="absolute left-0 top-0 origin-top-left scale-[0.6]">
              <CCButton />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroPhone;
