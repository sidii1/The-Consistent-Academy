import type { ComponentPropsWithoutRef } from "react";
import { useFlitIn } from "@/lib/clayMotion";

/** A group that mounts late (posts from the database, say) and still has its cards flit in. */
export const FlitGroup = (props: ComponentPropsWithoutRef<"div">) => <div ref={useFlitIn<HTMLDivElement>()} {...props} />;
