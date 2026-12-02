import { forwardRef } from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "stat" | "glass";
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className = "", variant = "default", ...props }, ref) => {
    const baseClasses = "rounded-2xl border transition-colors";
    
    const variantClasses = {
      default: "bg-white dark:bg-[#121215] border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 shadow-sm",
      stat: "bg-white dark:bg-[#121215] border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 shadow-sm",
      glass: "backdrop-blur-md bg-white/80 dark:bg-[#121215]/80 border-zinc-200 dark:border-white/10 shadow-sm",
    };
    
    const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${className}`;
    
    return <div className={combinedClasses} ref={ref} {...props} />;
  }
);

Card.displayName = "Card";

export { Card };
