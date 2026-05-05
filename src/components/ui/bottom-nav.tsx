import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface BottomNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface BottomNavProps {
  items: BottomNavItem[];
  activeItem: string;
  onItemClick: (id: string) => void;
  className?: string;
}

export function BottomNav({ items, activeItem, onItemClick, className }: BottomNavProps) {
  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 bg-card border-t border-border",
      "flex items-center justify-around px-2 py-2 z-50",
      "shadow-floating",
      className
    )}>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeItem === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onItemClick(item.id)}
            className={cn(
              "flex flex-col items-center justify-center",
              "min-w-0 flex-1 p-2 rounded-lg relative",
              "transition-all duration-200 ease-smooth",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50",
              isActive 
                ? "text-primary bg-pill-bg" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <div className="relative">
              <Icon 
                className={cn(
                  "w-5 h-5 mb-1 transition-transform duration-200",
                  isActive && "scale-110"
                )} 
              />
              {item.badge && item.badge > 0 && (
                <span className={cn(
                  "absolute -top-1 -right-1",
                  "bg-destructive text-destructive-foreground",
                  "text-xs font-semibold",
                  "min-w-5 h-5 rounded-full",
                  "flex items-center justify-center",
                  "animate-pill-bounce"
                )}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </div>
            <span className={cn(
              "text-xs font-medium leading-none",
              "transition-colors duration-200",
              isActive ? "text-primary" : "text-muted-foreground"
            )}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}