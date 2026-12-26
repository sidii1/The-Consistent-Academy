import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TECH_PARTNER_ID, TechPartnerCredit } from "@/components/home/TechPartner";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { preloadPage } from "@/components/app/pages";
import { pageMoveDelay } from "@/lib/pageMove";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type NavItem = {
  name: string;
  path?: string;
  sectionId?: string;
  /** Shown on hover (desktop) / as a caption (mobile). */
  tooltip?: string;
};

const navLinks: NavItem[] = [
  { name: "Home", sectionId: "home" },
  { name: "Courses", path: "/courses" },
  { name: "Blog", path: "/blog" },
  { name: "Careers", path: "/careers" },
  { name: "LBFP", path: "/lbfp" },
  { name: "Webinars", path: "/webinars" },
  { name: "Game", path: "/game", tooltip: "PADRE'S SLIVER SEARCH" },
  { name: "Tests", path: "/tests" },
  { name: "Contact", path: "/contact" },
];

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Lets fixed page furniture (the WhatsApp button) step aside while the menu is open.
  useEffect(() => {
    document.body.dataset.menuOpen = String(isMobileMenuOpen);
    return () => {
      delete document.body.dataset.menuOpen;
    };
  }, [isMobileMenuOpen]);
  const [activeSection, setActiveSection] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Update active section based on scroll position (only on home page)
      if (location.pathname === "/") {
        const sections = ["home", "founder", "courses", "testimonials"];
        let foundActiveSection = false;

        for (const sectionId of sections.reverse()) {
          const element = document.getElementById(sectionId);
          if (element) {
            const rect = element.getBoundingClientRect();
            if (rect.top <= 150) {
              setActiveSection(sectionId);
              foundActiveSection = true;
              break;
            }
          }
        }

        // If no section is found, default to "home"
        if (!foundActiveSection) {
          setActiveSection("home");
        }
      }
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.key]); // the object itself is new on every render of the routes

  const handleNavClick = (item: NavItem) => {
    // Moving to another page: the open phone menu stays until that page takes its place.
    const leaving = item.path ? item.path !== location.pathname : location.pathname !== "/";
    if (item.path) {
      navigate(item.path);
    } else if (item.sectionId) {
      if (location.pathname !== "/") {
        navigate("/", { state: { scrollTo: item.sectionId } });
      } else {
        if (item.sectionId === "home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const element = document.getElementById(item.sectionId);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }
      }
    }
    if (!leaving) setIsMobileMenuOpen(false);
  };

  // Handle scroll to section when navigating from another page
  const scrollTo: string | undefined = location.state?.scrollTo;
  useEffect(() => {
    if (scrollTo && location.pathname === "/") {
      const id = scrollTo;
      // Look the section up late: a lazy one replaces its placeholder just after the page mounts.
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100 + pageMoveDelay() * 1000 + 300);
      // Clear the state
      window.history.replaceState({}, document.title);
    }
  }, [location.key, location.pathname, scrollTo]);

  const isActive = (item: NavItem) => {
    if (item.path) {
      return location.pathname === item.path;
    }
    if (item.sectionId && location.pathname === "/") {
      return activeSection === item.sectionId;
    }
    return false;
  };

  return (
    <>
      <header
        data-intro="navbar"
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 max-md:py-0",
          isScrolled ? "py-2.5 max-md:bg-neo-base max-md:shadow-neo-bar" : "py-5"
        )}
      >
        <div className="container mx-auto px-4">
          <motion.nav
            className={cn(
              // Phones: one 56px bar, no floating card. The section chips (MobileSectionNav)
              // sit inside this same bar and replace the logo once the page has scrolled.
              // It is also the layer that stays put on a page move: the bar itself, not the padding
              // around it, so its text lines up between a scrolled page and a new one.
              "[view-transition-name:site-header] md:rounded-3xl md:px-5 md:py-2.5 max-md:flex max-md:h-14 max-md:items-center max-md:[&>div]:w-full transition-all duration-500",
              isScrolled
                ? "md:neo-surface"
                : "bg-transparent"
            )}
          >
            <div className="flex items-center justify-between">
              <Link
                to="/"
                aria-label="The Consistent Academy, home"
                className="flex items-center gap-3 max-md:min-h-11 max-md:gap-2 transition-opacity duration-200 max-md:[body[data-section-nav=true]:not([data-menu-open=true])_&]:invisible max-md:[body[data-section-nav=true]:not([data-menu-open=true])_&]:opacity-0"
              >
                <motion.div
                  className="w-10 h-10 max-md:h-9 max-md:w-9 max-md:rounded-neo-inner max-md:shadow-neo-flat-sm rounded-neo-btn neo-surface flex items-center justify-center overflow-hidden"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <img src="/logo.png" alt="The Consistent Academy" className="w-full h-full object-cover" />
                </motion.div>
                <span className="font-display font-bold text-xl text-neo-fg hidden sm:block lg:hidden xl:block whitespace-nowrap">
                  The Consistent Academy
                </span>
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center gap-1">
                {navLinks.map((item) => {
                  const button = (
                    <motion.button
                      key={item.name}
                      onClick={() => handleNavClick(item)}
                      onPointerEnter={() => item.path && void preloadPage(item.path)}
                      className={cn(
                        "relative px-3 xl:px-4 py-2.5 rounded-neo-btn text-sm font-medium whitespace-nowrap transition-all duration-300 ease-out",
                        isActive(item)
                          ? "text-primary-dark"
                          : "text-neo-muted hover:text-neo-fg hover:neo-surface-sm active:neo-inset-sm"
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* The pressed well is its own layer, so it can slide to the next item on a page move. */}
                      {isActive(item) && (
                        <span aria-hidden="true" className="absolute inset-0 rounded-neo-btn shadow-neo-inset [view-transition-name:nav-well]" />
                      )}
                      {item.name}
                    </motion.button>
                  );
                  return item.tooltip ? (
                    <Tooltip key={item.name}>
                      <TooltipTrigger asChild>{button}</TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        className="neo-surface-sm rounded-neo-btn border-0 bg-neo-base px-3 py-1.5 text-xs font-bold tracking-wide text-primary-dark"
                      >
                        {item.tooltip}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    button
                  );
                })}
              </div>

              <div className="hidden lg:block whitespace-nowrap">
                <NeumorphicButton to="/contact" variant="primary" size="sm">
                  Enroll Now
                </NeumorphicButton>
              </div>

              {/* Mobile Menu Button */}
              <motion.button
                className="lg:hidden flex h-11 w-11 items-center justify-center rounded-neo-btn neo-surface-sm max-md:-mr-2 max-md:bg-transparent max-md:shadow-none text-neo-fg active:neo-inset-sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                whileTap={{ scale: 0.95 }}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </motion.button>
            </div>
          </motion.nav>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-neo-base/80 backdrop-blur-md"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            {/* Panel — extruded surface */}
            <div
              id="mobile-menu"
              className="absolute top-24 left-4 right-4 rounded-neo-card neo-surface p-6 max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain max-md:top-16 max-md:p-3 max-md:max-h-[calc(100dvh-5rem)]"
            >
              <div className="flex flex-col gap-2 max-md:grid max-md:grid-cols-2 max-md:gap-1.5">
                {navLinks.map((item, index) => (
                  <div key={item.name}>
                    <button
                      onClick={() => handleNavClick(item)}
                      className={cn(
                        "block w-full text-left px-5 py-3.5 max-md:min-h-12 max-md:px-4 max-md:py-2 max-md:leading-tight rounded-neo-btn text-base font-medium transition-all duration-300",
                        isActive(item)
                          ? "neo-inset text-primary-dark"
                          : "text-neo-fg hover:neo-surface-sm active:neo-inset-sm"
                      )}
                    >
                      {item.name}
                      {item.tooltip && (
                        <span className="block text-[11px] font-bold tracking-wide text-primary-dark">{item.tooltip}</span>
                      )}
                    </button>
                  </div>
                ))}
                <div
                  className="mt-4 max-md:col-span-2 max-md:mt-2"
                >
                  <NeumorphicButton to="/contact" variant="primary" className="w-full">
                    Enroll Now
                  </NeumorphicButton>
                </div>
                <div className="mt-4 max-md:col-span-2 max-md:mt-2">
                  <TechPartnerCredit onSelect={() => handleNavClick({ name: "Tech partner", sectionId: TECH_PARTNER_ID })} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};