import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'accent' | 'warning' | 'danger';
  className?: string;
  animationDelay?: number;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  className,
  animationDelay = 0,
}: MetricCardProps) {
  const variantStyles = {
    default: 'glass-card border-white/5',
    primary: 'bg-primary text-primary-foreground glow-primary',
    accent: 'bg-accent text-accent-foreground glow-accent',
    warning: 'glass-card border-risk-medium/20',
    danger: 'glass-card border-risk-high/20',
  };

  const iconBgStyles = {
    default: 'bg-primary/10 text-primary',
    primary: 'bg-white/20 text-white',
    accent: 'bg-white/20 text-white',
    warning: 'bg-risk-medium/20 text-risk-medium',
    danger: 'bg-risk-high/20 text-risk-high',
  };

  return (
    <div
      className={cn(
        'relative group transition-all duration-500 hover:-translate-y-1',
        variantStyles[variant],
        className
      )}
      style={{
        animationDelay: `${animationDelay}ms`,
        animation: 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        opacity: 0
      }}
    >
      {/* Decorative inner glow */}
      <div className="absolute -inset-px bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[inherit]" />

      <div className="relative p-6 flex items-start justify-between">
        <div className="flex-1">
          <p className={cn(
            'text-[13px] font-semibold tracking-wider uppercase opacity-60 mb-2',
            variant === 'default' ? 'text-foreground' : 'text-current'
          )}>
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold tracking-tight">
              {value}
            </h3>
          </div>
          {subtitle && (
            <p className={cn(
              'text-xs mt-1.5 font-medium opacity-50',
              variant === 'default' ? 'text-muted-foreground' : 'text-current'
            )}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div className={cn(
              'flex items-center gap-1.5 mt-3 text-[13px] font-bold',
              trend.isPositive ? 'text-risk-low' : 'text-risk-high'
            )}>
              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-current/10">
                {trend.isPositive ? '↑' : '↓'}
              </span>
              <span>{Math.abs(trend.value)}%</span>
              <span className="opacity-40 font-medium ml-1">vs last month</span>
            </div>
          )}
        </div>
        <div className={cn(
          'p-3 rounded-2xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3',
          iconBgStyles[variant]
        )}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

