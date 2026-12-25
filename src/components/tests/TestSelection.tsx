import { motion } from "framer-motion";
import { Award, Baby, ChevronDown, GraduationCap, TrendingUp } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { PREFERS_REDUCED_MOTION } from "@/lib/device";

export type TestKey = "kids" | "adults" | "leadership";

interface TestSelectionProps {
  onSelect: (test: TestKey) => void;
  onSignOut: () => void;
}

const PHONE_TESTS: { key: TestKey; name: string; audience: string; count: number; details: string[] }[] = [
  {
    key: "kids",
    name: "Kids Test",
    audience: "Age 5-17 years",
    count: 25,
    details: ["Basic grammar concepts", "Fill in the blanks, analogies, synonyms, and more", "Age-appropriate difficulty level"],
  },
  {
    key: "adults",
    name: "Adults Test",
    audience: "Advanced learners",
    count: 28,
    details: ["Advanced grammar", "Idioms, analogies, vocabulary, and sentence improvement", "Professional-level difficulty"],
  },
  {
    key: "leadership",
    name: "Leadership",
    audience: "Style assessment",
    count: 60,
    details: ["6 leadership dimensions", "Discover your dominant leadership style", "Psychometric self-assessment"],
  },
];

/** Phones: all three tests as rows of one card, details on request. */
const PhoneSelection = ({ onSelect, onSignOut }: TestSelectionProps) => (
  <div className="md:hidden">
    <h1 className="text-[1.625rem] font-bold leading-tight tracking-tight text-neo-fg">Choose Your Test</h1>
    <p className="mt-1 text-[0.9375rem] text-neo-muted">Select a test to begin your assessment</p>

    <ul className="mt-4 divide-y divide-neo-fg/10 rounded-3xl px-4 neo-surface">
      {PHONE_TESTS.map(({ key, name, audience, count, details }) => (
        <li key={key} className="pb-1 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[1.0625rem] font-semibold leading-snug text-neo-fg">{name}</h2>
              <p className="text-sm text-neo-muted">{audience}</p>
            </div>
            <NeumorphicButton
              onClick={() => onSelect(key)}
              aria-label={`Start ${name}`}
              className="shrink-0 rounded-neo-btn px-6 text-[0.9375rem] max-sm:px-6"
            >
              Start
            </NeumorphicButton>
          </div>
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-neo-inner text-sm text-neo-fg focus-visible:shadow-neo-focus focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              {count} questions
              <span className="ml-auto flex items-center gap-1 font-semibold text-primary-dark">
                What it covers
                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </span>
            </summary>
            <ul className="list-disc space-y-1 pb-3 pl-5 text-sm leading-relaxed text-neo-muted marker:text-primary-dark">
              {details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>
        </li>
      ))}
    </ul>

    <button
      type="button"
      onClick={onSignOut}
      className="mt-3 min-h-11 rounded-neo-inner px-2 text-sm font-medium text-neo-muted underline underline-offset-4 focus-visible:shadow-neo-focus focus-visible:outline-none"
    >
      Sign out
    </button>
  </div>
);

export const TestSelection = ({ onSelect, onSignOut }: TestSelectionProps) => (
  <>
    <PhoneSelection onSelect={onSelect} onSignOut={onSignOut} />

    <div className="max-md:hidden">
      <div className="text-center mb-7">
        <motion.div
          initial={PREFERS_REDUCED_MOTION ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-neu-lg"
        >
          <Award className="w-10 h-10 text-white" />
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-bold mb-3 text-gradient">
          Choose Your Test
        </h1>
        <p className="text-lg text-muted-foreground">
          Select a test to begin your assessment
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Kids Test */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <NeumorphicCard className="h-full hover:shadow-neu-xl">
            <div className="p-8 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-neu-lg">
                  <Baby className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Kids Test</h2>
                  <p className="text-sm text-muted-foreground">Age 5-17 Years</p>
                </div>
              </div>
              <div className="flex-1 space-y-2 mb-6">
                {["25 Questions covering basic grammar concepts", "Fill in the blanks, analogies, synonyms, and more", "Age-appropriate difficulty level"].map((t) => (
                  <div key={t} className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{t}</p>
                  </div>
                ))}
              </div>
              <NeumorphicButton variant="primary" onClick={() => onSelect("kids")} className="w-full">
                Start Kids Test
              </NeumorphicButton>
            </div>
          </NeumorphicCard>
        </motion.div>

        {/* Adults Test */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <NeumorphicCard className="h-full hover:shadow-neu-xl">
            <div className="p-8 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-neu-lg">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Adults Test</h2>
                  <p className="text-sm text-muted-foreground">Advanced Learners</p>
                </div>
              </div>
              <div className="flex-1 space-y-2 mb-6">
                {["28 Questions covering advanced grammar", "Idioms, analogies, vocabulary, and sentence improvement", "Professional-level difficulty"].map((t) => (
                  <div key={t} className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{t}</p>
                  </div>
                ))}
              </div>
              <NeumorphicButton variant="primary" onClick={() => onSelect("adults")} className="w-full">
                Start Adults Test
              </NeumorphicButton>
            </div>
          </NeumorphicCard>
        </motion.div>

        {/* Leadership Test */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <NeumorphicCard className="h-full hover:shadow-neu-xl">
            <div className="p-8 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-neu-lg">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Leadership</h2>
                  <p className="text-sm text-muted-foreground">Style Assessment</p>
                </div>
              </div>
              <div className="flex-1 space-y-2 mb-6">
                {["60 Questions across 6 leadership dimensions", "Discover your dominant leadership style", "Psychometric self-assessment"].map((t) => (
                  <div key={t} className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{t}</p>
                  </div>
                ))}
              </div>
              <NeumorphicButton variant="primary" onClick={() => onSelect("leadership")} className="w-full">
                Start Leadership Test
              </NeumorphicButton>
            </div>
          </NeumorphicCard>
        </motion.div>
      </div>

      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center min-h-11 px-4 rounded-full text-sm text-muted-foreground hover:text-destructive transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          Sign Out
        </button>
      </div>
    </div>
  </>
);
