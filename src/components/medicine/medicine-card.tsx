import { Medicine } from "@/types/medicine";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  Clock, 
  Pill, 
  AlertTriangle, 
  CheckCircle, 
  MoreVertical,
  Calendar
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MedicineCardProps {
  medicine: Medicine;
  nextDose?: {
    time: string;
    isToday: boolean;
  };
  onTake?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onRefill?: () => void;
  className?: string;
}

export function MedicineCard({
  medicine,
  nextDose,
  onTake,
  onEdit,
  onDelete,
  onRefill,
  className
}: MedicineCardProps) {
  const isLowStock = medicine.remainingStock <= medicine.stockAlert;
  const pillShapeClasses = {
    round: "rounded-full",
    oval: "rounded-full",
    square: "rounded-sm",
    capsule: "rounded-full"
  };

  return (
    <Card className={cn(
      "p-4 transition-all duration-200",
      "hover:shadow-card hover:-translate-y-0.5",
      "border-l-4",
      isLowStock ? "border-l-warning" : "border-l-primary",
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          {/* Medicine visual indicator */}
          <div className={cn(
            "w-12 h-12 flex items-center justify-center",
            "bg-pill-bg border-2 border-primary/20",
            pillShapeClasses[medicine.shape]
          )}>
            <Pill 
              className="w-6 h-6 text-primary" 
              style={{ color: medicine.color }}
            />
          </div>

          {/* Medicine info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground truncate">
                {medicine.name}
              </h3>
              {!medicine.isActive && (
                <Badge variant="secondary" className="text-xs">
                  Inactive
                </Badge>
              )}
            </div>
            
            <p className="text-sm text-muted-foreground mb-2">
              {medicine.dosage} • {medicine.frequency.replace('-', ' ')}
            </p>

            {/* Next dose info */}
            {nextDose && medicine.isActive && (
              <div className="flex items-center gap-1 text-sm">
                <Clock className="w-4 h-4 text-primary" />
                <span className={cn(
                  nextDose.isToday ? "text-primary font-medium" : "text-muted-foreground"
                )}>
                  Next: {nextDose.time} {nextDose.isToday ? "today" : "tomorrow"}
                </span>
              </div>
            )}

            {/* Stock warning */}
            {isLowStock && (
              <div className="flex items-center gap-1 mt-2 text-warning">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {medicine.remainingStock} left - Refill needed
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {nextDose && medicine.isActive && (
            <Button
              size="sm"
              onClick={onTake}
              className="bg-gradient-success hover:opacity-90"
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Take
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Calendar className="w-4 h-4 mr-2" />
                Edit Schedule
              </DropdownMenuItem>
              {isLowStock && (
                <DropdownMenuItem onClick={onRefill}>
                  <Pill className="w-4 h-4 mr-2" />
                  Refill Stock
                </DropdownMenuItem>
              )}
              <DropdownMenuItem 
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                Delete Medicine
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stock indicator */}
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Stock remaining</span>
          <span className={cn(
            "font-medium",
            isLowStock ? "text-warning" : "text-foreground"
          )}>
            {medicine.remainingStock} pills
          </span>
        </div>
        <div className="mt-1 w-full bg-muted rounded-full h-2">
          <div 
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              isLowStock ? "bg-warning" : "bg-primary"
            )}
            style={{ 
              width: `${Math.max(5, (medicine.remainingStock / (medicine.remainingStock + 20)) * 100)}%` 
            }}
          />
        </div>
      </div>
    </Card>
  );
}