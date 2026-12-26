import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { useFlitIn } from "@/lib/clayMotion";

interface SectionWrapperProps {
  children: ReactNode;
  className?: string;
  id?: string;
  variant?: "default" | "raised" | "purple";
}

export const SectionWrapper = ({ 
  children, 
  className, 
  id,
  variant = "default" 
}: SectionWrapperProps) => {
  const variants = {
    default: "",
    // max-sm: phones lose too much width to stacked margins + padding.
    raised: "rounded-[3rem] shadow-neu-lg bg-gradient-to-br from-card to-secondary/10 p-8 md:p-12 mx-4 md:mx-8 max-sm:mx-0 max-sm:px-4 max-sm:rounded-[2rem]",
    purple: "bg-section-purple rounded-[3rem] p-8 md:p-12 mx-4 md:mx-8 max-sm:mx-0 max-sm:px-4 max-sm:rounded-[2rem]",
  };

  const ref = useFlitIn<HTMLElement>();
  return (
    <section
      ref={ref}
      id={id}
      className={cn(
        "py-9 md:py-14 relative overflow-visible",
        variants[variant],
        className
      )}
    >
      <div className={cn("container mx-auto px-4 max-sm:px-5", variant !== "default" && "max-sm:px-0")}>
        {children}
      </div>
    </section>
  );
};
