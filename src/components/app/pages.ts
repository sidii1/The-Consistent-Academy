import { createElement, lazy, type ComponentType } from "react";

type Load = () => Promise<{ default: ComponentType }>;

/**
 * A page in its own chunk that can be fetched ahead of time. Once fetched it renders at once;
 * React.lazy alone would still show its blank fallback for a moment.
 */
const page = (load: Load) => {
  let ready: ComponentType | undefined;
  const preload = () =>
    load().then((m) => {
      ready = m.default;
    });
  const Lazy = lazy(load);
  const Page = () => createElement(ready ?? Lazy);
  return Object.assign(Page, { preload });
};

export const Courses = page(() => import("@/pages/Courses"));
export const CourseDetail = page(() => import("@/pages/CourseDetail"));
export const Careers = page(() => import("@/pages/Careers"));
export const Contact = page(() => import("@/pages/Contact"));
export const Tests = page(() => import("@/pages/Tests"));
export const NotFound = page(() => import("@/pages/NotFound"));
export const Login = page(() => import("@/pages/Login"));
export const Blog = page(() => import("@/pages/Blog"));
export const BlogPost = page(() => import("@/pages/BlogPost"));
export const AdminBlogs = page(() => import("@/pages/AdminBlogs"));
export const AdminDashboard = page(() => import("@/pages/AdminDashboard"));
export const ClubPage = page(() => import("@/pages/club/ClubPage"));
export const LeadershipBentoForwardProgram = page(() => import("@/pages/LeadershipBentoForwardProgram"));
export const Webinars = page(() => import("@/pages/Webinars"));
export const Game = page(() => import("@/pages/Game"));
export const PrivacyPolicy = page(() => import("@/pages/legal/PrivacyPolicy"));
export const Terms = page(() => import("@/pages/legal/Terms"));
export const RefundPolicy = page(() => import("@/pages/legal/RefundPolicy"));
export const ShippingPolicy = page(() => import("@/pages/legal/ShippingPolicy"));

const BY_PATH: Record<string, { preload: () => Promise<void> }> = {
  "/courses": Courses,
  "/careers": Careers,
  "/contact": Contact,
  "/tests": Tests,
  "/login": Login,
  "/blog": Blog,
  "/admin": AdminDashboard,
  "/admin/blogs": AdminBlogs,
  "/club": ClubPage,
  "/lbfp": LeadershipBentoForwardProgram,
  "/webinars": Webinars,
  "/game": Game,
  "/privacy-policy": PrivacyPolicy,
  "/terms": Terms,
  "/refund-policy": RefundPolicy,
  "/shipping-policy": ShippingPolicy,
};

/** Fetch the chunk for a path. Never rejects: a failed fetch is retried when the page renders. */
export const preloadPage = (path: string): Promise<void> => {
  if (path === "/") return Promise.resolve(); // the landing page is in the main bundle
  const target =
    BY_PATH[path.replace(/\/$/, "")] ?? (path.startsWith("/courses/") ? CourseDetail : path.startsWith("/blog/") ? BlogPost : NotFound);
  return target.preload().catch(() => {});
};
