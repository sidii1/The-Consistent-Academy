import { useLayoutEffect, useRef } from "react";
import { Award, BookOpen, Clock, Users } from "lucide-react";
import EnrollNowButton from "@/components/ui/EnrollNowButton";
import CCButton from "@/components/ui/CCButton";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { Wordmark } from "@/components/home/Wordmark";
import { courses, kidsCourses } from "@/data/courses";
import { spreadPhoto, useFlitIn } from "@/lib/clayMotion";
import { cn } from "@/lib/utils";

/** The hero photo is the largest paint. React 18 only accepts the attribute in lower case. */
const HIGH_PRIORITY = { fetchpriority: "high" } as Record<string, string>;

/** Every line here is stated elsewhere on the site (founder bio, book list, course catalogue). */
const FACTS = [
  { icon: Clock, tone: "text-tone-when", title: "Over 19 years", text: "of experience" },
  { icon: Award, tone: "text-tone-learn", title: "British Council Certified", text: "IELTS Master Trainer" },
  { icon: Users, tone: "text-tone-who", title: `${courses.length} professional courses`, text: `and ${kidsCourses.length} for kids` },
  { icon: BookOpen, tone: "text-tone-price", title: "3 published books", text: "by founder Vidya Wankhade" },
];

/**
 * First screen of the landing page from 640px up: a real class fills the right side and
 * dissolves into the clay. It leaves room at the bottom for the next section's heading.
 */
export const HeroDesktop = ({ startAnim }: { startAnim: boolean }) => {
  const flit = useFlitIn<HTMLElement>(startAnim);
  const photo = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => spreadPhoto(photo.current, startAnim), [startAnim]);

  return (
    <section ref={flit} id="home" className="relative flex min-h-[clamp(38rem,calc(100svh-8.5rem),52rem)] flex-col overflow-x-clip pb-8">
      <div
        ref={photo}
        className="photo-spread-x absolute bottom-14 right-0 top-0 w-[60%] max-w-[1040px]"
      >
        <img
          src="/hero/classroom-1600.webp"
          srcSet="/hero/classroom-1000.webp 1000w, /hero/classroom-1600.webp 1568w"
          sizes="60vw"
          width={1568}
          height={1176}
          alt="Vidya Wankhade teaching a class of students"
          {...HIGH_PRIORITY}
          className="absolute inset-0 h-full w-full object-cover object-[100%_85%]"
        />
      </div>

      <div className="container relative mx-auto flex flex-1 items-center px-4 pb-8 pt-28">
        <div>
          <h1 className="sr-only">The Consistent Academy - IELTS &amp; English Learning</h1>
          <Wordmark start={startAnim} sizes={["clamp(2.1rem, 4.2vw, 4.3rem)", "clamp(3.75rem, 7.6vw, 7.75rem)", "clamp(2.8rem, 5.7vw, 5.8rem)"]} middleClass="py-1.5" />
          <p className="mt-4 max-w-[21rem] text-balance text-xl font-medium text-neo-fg xl:max-w-none xl:text-2xl">
            IELTS, communication &amp; leadership training in Pune
          </p>
          <div className="mt-14 flex items-center gap-7">
            <EnrollNowButton to="/contact" aria-label="Join today" />
            {/* The C.C. Club orb is drawn at 140px; 104px here. */}
            <div className="relative h-[104px] w-[104px] shrink-0">
              <div className="absolute left-0 top-0 origin-top-left scale-[0.743]">
                <CCButton />
              </div>
            </div>
            <SocialLinks />
          </div>
        </div>
      </div>

      <div className="container relative mx-auto px-4">
        {/* <ul className="grid grid-cols-2 gap-y-4 rounded-xl px-2 py-5 neo-surface lg:grid-cols-4 lg:divide-x lg:divide-neo-fg/10">
          {FACTS.map(({ icon: Icon, tone, title, text }) => (
            <li key={title} className="flex items-center gap-3.5 px-5">
              <Icon className={cn("h-6 w-6 shrink-0", tone)} aria-hidden="true" />
              <span className="text-sm leading-snug text-neo-muted">
                <span className="block text-[1.0625rem] font-bold text-tone-ink">{title}</span>
                {text}
              </span>
            </li>
          ))}
        </ul> */}
      </div>
    </section>
  );
};

export default HeroDesktop;
