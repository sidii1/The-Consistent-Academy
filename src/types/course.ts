/** Shared shape of a professional course (src/data/courses.ts). */
export interface CourseModule {
  title: string;
  duration?: string;
  /** One plain sentence on what the module is for (course page only). */
  summary?: string;
  topics: string[];
}

export interface Course {
  /** Must match an entry in src/shared/pricing.ts so the server charges the right amount. */
  productId?: string;
  /** URL slug for /courses/:slug. */
  slug?: string;
  title: string;
  subtitle?: string;
  /** Short (1-2 sentences): also used as the SEO meta description and in course cards. */
  description: string;
  /** Longer "About this course" copy for the course page. */
  overview?: string;
  /** What a participant can do by the end (course page "What you'll learn"). */
  outcomes?: string[];
  image: string;
  hours: string;
  price: string;
  modules: number;
  targetAudience: string | string[];
  promise?: string;
  moduleDetails: CourseModule[];
  highlights?: string[];
}
