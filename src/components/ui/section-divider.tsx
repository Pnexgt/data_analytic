import { cn } from "@/lib/utils";

interface SectionDividerProps {
  className?: string;
  variant?: "default" | "gradient" | "glow" | "dashed" | "dotted";
  label?: string;
}

export const SectionDivider = ({ 
  className, 
  variant = "default",
  label 
}: SectionDividerProps) => {
  const variants = {
    default: "h-px bg-gradient-to-r from-transparent via-border to-transparent",
    gradient: "h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent",
    glow: "h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent shadow-[0_0_20px_hsl(var(--primary)/0.3)]",
    dashed: "h-px border-t border-dashed border-border",
    dotted: "h-[2px] bg-[radial-gradient(circle,hsl(var(--primary)/0.4)_1px,transparent_1px)] bg-[length:8px_2px]",
  };

  if (label) {
    return (
      <div className={cn("relative flex items-center py-6", className)}>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-border/50" />
        <span className="px-4 text-xs font-medium uppercase tracking-widest text-muted-foreground bg-background">
          {label}
        </span>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent via-border to-border/50" />
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "w-full my-8",
        variants[variant],
        className
      )} 
    />
  );
};

export const FancyDivider = ({ className }: { className?: string }) => (
  <div className={cn("relative py-8", className)}>
    <div className="absolute inset-0 flex items-center">
      <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
    </div>
    <div className="relative flex justify-center">
      <div className="flex items-center gap-2 bg-background px-4">
        <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
        <div className="w-2 h-2 rounded-full bg-primary/60 animate-pulse" />
        <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
      </div>
    </div>
  </div>
);

export const WaveDivider = ({ className }: { className?: string }) => (
  <div className={cn("w-full py-4 overflow-hidden", className)}>
    <svg 
      className="w-full h-4 text-primary/10" 
      viewBox="0 0 1200 12" 
      preserveAspectRatio="none"
    >
      <path 
        d="M0,6 Q150,0 300,6 T600,6 T900,6 T1200,6" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1"
      />
      <path 
        d="M0,6 Q150,12 300,6 T600,6 T900,6 T1200,6" 
        fill="none" 
        stroke="hsl(var(--primary)/0.3)" 
        strokeWidth="1"
      />
    </svg>
  </div>
);
