import type { ComponentPropsWithoutRef } from "react";
import { useFlitIn } from "@/lib/clayMotion";

/** A page's <main>, whose cards flit in as they scroll into view. */
export const ClayMain = (props: ComponentPropsWithoutRef<"main">) => <main ref={useFlitIn<HTMLElement>()} {...props} />;
