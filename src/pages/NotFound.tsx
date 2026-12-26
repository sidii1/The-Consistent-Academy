import { ClayMain } from "@/components/ui/clay-main";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-neo-base overflow-x-hidden">
      <Helmet>
        <title>Page not found | The Consistent Academy</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <Navbar />
      <ClayMain className="flex-1 flex items-center justify-center px-4 pt-28 pb-16 max-md:px-5 max-md:pt-[4.5rem] max-md:pb-9">
        <div className="neo-surface rounded-xl w-full max-w-xl px-10 py-10 text-center max-md:rounded-3xl max-md:px-5 max-md:py-7">
          <p className="text-7xl font-bold leading-none mb-4 max-md:mb-2 max-md:text-5xl text-gradient">404</p>
          <h1 className="text-2xl font-semibold text-neo-fg mb-6 max-md:mb-5 max-md:text-lg">Oops! Page not found</h1>
          <div className="flex items-center justify-center gap-4 max-md:flex-col max-md:gap-3">
            <NeumorphicButton to="/" variant="primary">
              Return to Home
            </NeumorphicButton>
            <div className="flex flex-wrap justify-center gap-4 max-md:gap-3">
              <NeumorphicButton to="/courses" variant="secondary" size="sm" className="md:h-11">
                Courses
              </NeumorphicButton>
              <NeumorphicButton to="/blog" variant="secondary" size="sm" className="md:h-11">
                Blog
              </NeumorphicButton>
            </div>
          </div>
        </div>
      </ClayMain>
      <Footer />
    </div>
  );
};

export default NotFound;
