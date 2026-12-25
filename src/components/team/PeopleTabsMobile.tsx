import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonCard, SnapRail } from "@/components/mobile";
import { advisoryBoardMembers } from "./AdvisoryBoard";
import { eleTeamMembers } from "./ExperientialLearningExperts";
import { toPerson } from "./TeamMemberCard";

type Tab = "visionaries" | "experts";

/** Room for the fixed 56px navbar when scrolling the tabs into view. */
const JUMP_OFFSET = 72;

/**
 * Phones only: Board of Visionaries and Experiential Learning Experts share one
 * section with two tabs, instead of two long stacks of cards.
 *
 * Anchors: `#visionaries` is the section. `#experts` is a focusable marker that
 * sits after the Visionaries list (so scroll-spy only lights "Experts" once that
 * list is behind you) or, with the Experts tab open, just above the tabs. Jumping
 * to it (chip bar focus or a `#experts` hash) opens the Experts tab and brings
 * the tabs into view.
 */
export const PeopleTabsMobile = () => {
  const [tab, setTab] = useState<Tab>("visionaries");
  const [pendingJump, setPendingJump] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const expertsTriggerRef = useRef<HTMLButtonElement>(null);

  const openExperts = useCallback(() => {
    setTab("experts");
    setPendingJump(true);
  }, []);

  useEffect(() => {
    if (!pendingJump) return;
    setPendingJump(false);
    const tabs = tabsRef.current;
    if (!tabs) return;
    window.scrollTo({ top: tabs.getBoundingClientRect().top + window.scrollY - JUMP_OFFSET, behavior: "auto" });
    expertsTriggerRef.current?.focus({ preventScroll: true });
  }, [pendingJump]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#experts") openExperts();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [openExperts]);

  const expertsAnchor = (
    <span id="experts" tabIndex={-1} onFocus={openExperts} className="block h-0 outline-none" />
  );

  return (
    <div id="visionaries" className="mt-9 relative scroll-mt-16">
      <div className="mb-4">
        <AnimatedHeading delay={0.1} className="mb-1">
          Board of <span className="text-gradient">Visionaries</span>
        </AnimatedHeading>
        <p className="text-neo-muted text-[0.95rem] leading-normal">
          A distinguished group of leaders, experts and mentors shaping the future of young achievers.
        </p>
      </div>

      {tab === "experts" && expertsAnchor}
      <div ref={tabsRef}>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="grid h-auto w-full grid-cols-2">
            <TabsTrigger value="visionaries" className="min-h-11">
              Visionaries
            </TabsTrigger>
            <TabsTrigger value="experts" className="min-h-11" ref={expertsTriggerRef}>
              Experts
            </TabsTrigger>
          </TabsList>

          <TabsContent value="visionaries" className="mt-4 space-y-2.5">
            {advisoryBoardMembers.map((m) => (
              <PersonCard key={m.id} person={toPerson(m)} />
            ))}
          </TabsContent>

          <TabsContent value="experts" className="mt-4">
            <div className="mb-1">
              <h3 className="text-lg font-bold tracking-tight mb-1 [word-spacing:0.08em]">
                Experiential Learning <span className="text-gradient">Experts</span>
              </h3>
              <p className="text-neo-muted text-sm leading-normal">
                Our dedicated team of facilitators crafting immersive, project-driven learning journeys that transform passive knowledge into real-world fluency and leadership confidence.
              </p>
            </div>
            <SnapRail label="Experiential Learning Experts" slideClassName="w-[62%]">
              {eleTeamMembers.map((m) => (
                <PersonCard key={m.id} person={toPerson(m)} layout="tile" />
              ))}
            </SnapRail>
          </TabsContent>
        </Tabs>
      </div>
      {tab === "visionaries" && expertsAnchor}
    </div>
  );
};

export default PeopleTabsMobile;
