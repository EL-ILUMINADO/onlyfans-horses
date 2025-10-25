import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export const UNderlineText = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <span
      className={cn(
        "underline underline-offset-4 decoration-dashed decoration-sky-400",
        className
      )}
    >
      {children}
    </span>
  );
};
