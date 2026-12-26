import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";


import RouteTracker from "@/components/app/RouteTracker";
import WhatsAppButton from "@/components/app/WhatsAppButton";
import { SmoothScrolling } from "@/components/app/SmoothScrolling";

import Index from "./pages/Index";
import AdminRoute from "@/components/app/AdminRoute";
import { movePage } from "@/lib/pageMove";
import {
  AdminBlogs, AdminDashboard, Blog, BlogPost, Careers, ClubPage, Contact, CourseDetail, Courses, Game,
  LeadershipBentoForwardProgram, Login, NotFound, PrivacyPolicy, RefundPolicy, ShippingPolicy, Terms, Tests,
  Webinars, preloadPage,
} from "@/components/app/pages";

const queryClient = new QueryClient();

/** Links fetch their page's code as soon as the pointer reaches them, so the click has nothing to wait for. */
const preloadOnIntent = (e: PointerEvent) => {
  const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (link && link.origin === window.location.origin) void preloadPage(link.pathname);
};

/**
 * Shows the page for the current URL. On a move to another page the old one stays until the new
 * one's code is here; then they are swapped inside a page move, starting at the top.
 */
const AnimatedRoutes = () => {
  const target = useLocation();
  const [shown, setShown] = useState(target);
  // Same page, new query or state: nothing to transition.
  const location = target.pathname === shown.pathname ? target : shown;

  useEffect(() => {
    window.history.scrollRestoration = "manual"; // every page opens at the top
    document.addEventListener("pointerover", preloadOnIntent, { passive: true });
    document.addEventListener("pointerdown", preloadOnIntent, { passive: true });
    return () => {
      document.removeEventListener("pointerover", preloadOnIntent);
      document.removeEventListener("pointerdown", preloadOnIntent);
    };
  }, []);

  useEffect(() => {
    if (target.pathname === shown.pathname) return;
    let cancelled = false;
    void preloadPage(target.pathname).then(() => {
      if (cancelled) return;
      movePage(shown.pathname, target.pathname, () => {
        flushSync(() => setShown(target));
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        window.dispatchEvent(new Event("page-swapped"));
      });
    });
    return () => {
      cancelled = true;
    };
  }, [target, shown]);

  return (
      <Suspense fallback={<div className="min-h-screen bg-neo-base" aria-busy="true" />}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:slug" element={<CourseDetail />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog" element={<Blog/>}/>
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route
          path="/admin/blogs"
          element={
            <AdminRoute>
              <AdminBlogs />
            </AdminRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        {/* CC Club — standalone, no navbar, self-managed auth gate */}
        <Route path="/club" element={<ClubPage />} />
        <Route path="/lbfp" element={<LeadershipBentoForwardProgram />} />
        <Route path="/webinars" element={<Webinars />} />
        <Route path="/game" element={<Game />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-right" />
        <BrowserRouter>
          <SmoothScrolling>
            <RouteTracker />

            <AnimatedRoutes />
            <WhatsAppButton />
          </SmoothScrolling>
        </BrowserRouter>
      </TooltipProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
