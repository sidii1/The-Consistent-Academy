import { motion } from "framer-motion";
import { reveal } from "@/lib/device";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Phone, MapPin, Instagram, MessageCircle, Linkedin } from "lucide-react";

export const Footer = () => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    if (window.location.pathname !== "/") {
      navigate("/", { state: { scrollTo: sectionId } });
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const footerLinks = {
    pages: [
      { name: "Home", onClick: () => scrollToSection("home") },
      { name: "Careers", path: "/careers" },
      { name: "LBFP", path: "/lbfp" },
      { name: "Webinars", path: "/webinars" },
      { name: "Courses", path: "/courses" },
      { name: "Tests", path: "/tests" },
      { name: "Blog", path: "/blog" },
      { name: "Contact", path: "/contact" },
      { name: "CC Club", path: "/club" },
      { name: "Testimonials", onClick: () => scrollToSection("testimonials") },
    ]
  };

  return (
    <footer className="bg-gradient-to-b from-card via-primary/5 to-primary/10 relative overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      {/* Purple accent blobs */}
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-48 h-48 bg-accent/10 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 max-sm:px-5 py-16 max-md:pt-8 max-md:pb-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-12 max-md:gap-5">
          {/* Brand */}
          <motion.div
            {...reveal({
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.6 },
            })}
          >
            <div className="flex items-center gap-3 mb-6 max-md:mb-2">
              <div className="w-11 h-11 max-md:h-9 max-md:w-9 rounded-xl bg-gradient-to-br from-primary to-accent shadow-neu flex items-center justify-center overflow-hidden">
                <img src="/logo.png" alt="The Consistent Academy" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-lg text-foreground">
                The Consistent Academy
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6 max-md:mb-3 max-md:leading-normal">
              Building confident communicators and leaders through IELTS preparation, business communication, public speaking and consistent expert guidance.
            </p>
            <div className="flex gap-3">
              {[
                { Icon: Instagram, href: "https://www.instagram.com/the_consistent_academy/", label: "Instagram" },
                { Icon: MessageCircle, href: "https://chat.whatsapp.com/Kw2YbntkWMqG66MVI9xSJq?mode=ac_t", label: "WhatsApp" },
                { Icon: Linkedin, href: "https://www.linkedin.com/company/the-consistent-academy/", label: "LinkedIn" }
              ].map(({ Icon, href, label }, index) => (
                <motion.a
                  key={index}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 shadow-neu-sm flex items-center justify-center text-primary hover:text-accent transition-colors"
                  whileHover={{ y: -2, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon size={18} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Pages */}
          <motion.div
            {...reveal({
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.6, delay: 0.1 },
            })}
          >
            <h4 className="font-semibold text-foreground mb-6 max-md:mb-1">Quick Links</h4>
            <ul className="grid grid-cols-2 max-md:grid-cols-3 gap-x-6 max-md:gap-x-3 sm:w-fit sm:gap-x-12">
              {footerLinks.pages.map((link, index) => (
                <li key={index}>
                  {link.path ? (
                    <Link
                      to={link.path}
                      className="inline-flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors text-sm"
                    >
                      {link.name}
                    </Link>
                  ) : (
                    <button
                      onClick={link.onClick}
                      className="inline-flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors text-sm"
                    >
                      {link.name}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>

         
          {/* Contact */}
          <motion.div
            {...reveal({
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.6, delay: 0.3 },
            })}
          >
            <h4 className="font-semibold text-foreground mb-6 max-md:mb-3">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-muted-foreground">
                <MapPin size={18} className="text-primary mt-0.5 flex-shrink-0" />
                <a href="https://www.google.com/maps/search/?api=1&query=Pune%2C+Maharashtra" target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 -my-3 hover:text-primary transition-colors">Pune, Maharashtra</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone size={18} className="text-primary flex-shrink-0" />
                <a href="tel:+917709109830" className="inline-flex items-center min-h-11 -my-3 hover:text-primary transition-colors">+91 77091 09830</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail size={18} className="text-primary flex-shrink-0" />
                <a href="mailto:theconsistentacademy@gmail.com" className="inline-flex items-center min-h-11 -my-3 hover:text-primary transition-colors [overflow-wrap:anywhere]">theconsistentacademy@gmail.com</a>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom */}
        <motion.div
          className="mt-16 max-md:mt-5 pt-8 max-md:pt-4 border-t border-primary/20 flex flex-col max-md:flex-col-reverse md:flex-row justify-between items-center gap-6 max-md:gap-1"
          {...reveal({
            initial: { opacity: 0 },
            whileInView: { opacity: 1 },
            viewport: { once: true },
            transition: { duration: 0.6, delay: 0.4 },
          })}
        >
          <div className="flex flex-col items-center md:items-start gap-3">
            <p className="text-sm text-muted-foreground max-md:text-xs max-md:text-center">
              © {currentYear} The Consistent Academy. All rights reserved.
            </p>

          </div>
          <div className="flex gap-6 max-md:flex-wrap max-md:justify-center max-md:gap-x-5 max-md:gap-y-0 max-md:[&>a]:text-[0.8125rem]">
            <Link to="/login?redirect=admin" className="inline-flex items-center min-h-11 text-sm text-muted-foreground hover:text-primary transition-colors">
              Admin Login
            </Link>
            <Link to="/privacy-policy" className="inline-flex items-center min-h-11 text-sm text-muted-foreground hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="inline-flex items-center min-h-11 text-sm text-muted-foreground hover:text-primary transition-colors">
              Terms of Service
            </Link>
            <Link to="/refund-policy" className="inline-flex items-center min-h-11 text-sm text-muted-foreground hover:text-primary transition-colors">
              Refund Policy
            </Link>
            <Link to="/shipping-policy" className="inline-flex items-center min-h-11 text-sm text-muted-foreground hover:text-primary transition-colors">
              Service Delivery
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};