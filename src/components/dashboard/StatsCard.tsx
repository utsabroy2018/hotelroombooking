import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  variant?: 'default' | 'gold' | 'success' | 'warning';
}

export function StatsCard({ title, value, subtitle, icon, variant = 'default' }: StatsCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-card p-6 shadow-hotel-md animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={cn(
            "mt-2 text-3xl font-serif font-bold",
            variant === 'gold' && 'text-hotel-gold',
            variant === 'success' && 'text-success',
            variant === 'warning' && 'text-warning',
            variant === 'default' && 'text-foreground'
          )}>
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          "flex h-12 w-12 items-center justify-center rounded-lg",
          variant === 'gold' && 'bg-hotel-gold/10 text-hotel-gold',
          variant === 'success' && 'bg-success/10 text-success',
          variant === 'warning' && 'bg-warning/10 text-warning',
          variant === 'default' && 'bg-primary/10 text-primary'
        )}>
          {icon}
        </div>
      </div>
      
      {/* Decorative element */}
      <div className={cn(
        "absolute -right-8 -bottom-8 h-32 w-32 rounded-full opacity-5",
        variant === 'gold' && 'bg-hotel-gold',
        variant === 'success' && 'bg-success',
        variant === 'warning' && 'bg-warning',
        variant === 'default' && 'bg-primary'
      )} />
    </div>
  );
}
