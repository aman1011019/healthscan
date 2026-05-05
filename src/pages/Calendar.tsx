import { useState, useEffect } from "react";
import { Medicine, MedicineIntake, CalendarEvent } from "@/types/medicine";
import { storageService } from "@/services/storageService";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Calendar as CalendarDayIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [dayEvents, setDayEvents] = useState<CalendarEvent[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadMedicines();
  }, []);

  useEffect(() => {
    loadDayEvents();
  }, [selectedDate, medicines]);

  const loadMedicines = () => {
    const loadedMedicines = storageService.getMedicines();
    setMedicines(loadedMedicines);
  };

  const loadDayEvents = () => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    const intakes = storageService.getIntakesByDate(dateStr);
    
    const events: CalendarEvent[] = [];
    
    medicines.forEach(medicine => {
      if (!medicine.isActive) return;
      
      // Check if medicine should be active on this date
      const startDate = new Date(medicine.startDate);
      const endDate = medicine.endDate ? new Date(medicine.endDate) : null;
      
      if (selectedDate < startDate) return;
      if (endDate && selectedDate > endDate) return;
      
      medicine.times.forEach(time => {
        const existingIntake = intakes.find(
          intake => intake.medicineId === medicine.id && intake.scheduledTime === time
        );
        
        events.push({
          id: `${medicine.id}-${time}`,
          medicineId: medicine.id,
          medicineName: medicine.name,
          time,
          status: existingIntake?.status || 'pending',
          date: dateStr,
          dosage: medicine.dosage
        });
      });
    });
    
    events.sort((a, b) => a.time.localeCompare(b.time));
    setDayEvents(events);
  };

  const handleTakeMedicine = (eventId: string, status: 'taken' | 'missed' | 'skipped') => {
    const event = dayEvents.find(e => e.id === eventId);
    if (!event) return;

    const intake: MedicineIntake = {
      id: storageService.generateId(),
      medicineId: event.medicineId,
      scheduledTime: event.time,
      actualTime: status === 'taken' ? new Date().toTimeString().substring(0, 5) : undefined,
      status,
      date: event.date,
      notes: status === 'skipped' ? 'Manually skipped' : undefined,
      createdAt: new Date().toISOString()
    };

    storageService.saveIntake(intake);
    loadDayEvents();

    // Update medicine stock if taken
    if (status === 'taken') {
      const medicine = medicines.find(m => m.id === event.medicineId);
      if (medicine) {
        const newStock = Math.max(0, medicine.remainingStock - 1);
        storageService.updateMedicineStock(medicine.id, newStock);
      }
    }

    toast({
      title: "Status updated",
      description: `${event.medicineName} marked as ${status}.`,
    });
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const intakes = storageService.getIntakesByDate(dateStr);
    
    let totalEvents = 0;
    let takenCount = 0;
    
    medicines.forEach(medicine => {
      if (!medicine.isActive) return;
      
      const startDate = new Date(medicine.startDate);
      const endDate = medicine.endDate ? new Date(medicine.endDate) : null;
      
      if (date < startDate) return;
      if (endDate && date > endDate) return;
      
      medicine.times.forEach(time => {
        totalEvents++;
        const intake = intakes.find(
          i => i.medicineId === medicine.id && i.scheduledTime === time
        );
        if (intake?.status === 'taken') takenCount++;
      });
    });
    
    return { totalEvents, takenCount };
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="container max-w-4xl mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-primary" />
          Medicine Calendar
        </h1>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Calendar */}
        <Card className="p-4">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth('prev')}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth('next')}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
              if (!day) {
                return <div key={index} className="h-10" />;
              }

              const { totalEvents, takenCount } = getEventsForDate(day);
              const completionRate = totalEvents > 0 ? (takenCount / totalEvents) * 100 : 0;

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "h-10 text-sm rounded-lg border transition-all",
                    "hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary",
                    isSelected(day) && "bg-primary text-primary-foreground border-primary",
                    isToday(day) && !isSelected(day) && "border-primary text-primary",
                    !isSelected(day) && !isToday(day) && "border-border",
                    totalEvents === 0 && "text-muted-foreground"
                  )}
                >
                  <div className="flex flex-col items-center">
                    <span>{day.getDate()}</span>
                    {totalEvents > 0 && (
                      <div className="flex gap-0.5 mt-0.5">
                        {completionRate === 100 ? (
                          <div className="w-1 h-1 bg-accent rounded-full" />
                        ) : completionRate > 0 ? (
                          <div className="w-1 h-1 bg-warning rounded-full" />
                        ) : (
                          <div className="w-1 h-1 bg-muted-foreground rounded-full" />
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-accent rounded-full" />
              <span>All taken</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-warning rounded-full" />
              <span>Partial</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-muted-foreground rounded-full" />
              <span>Pending</span>
            </div>
          </div>
        </Card>

        {/* Day details */}
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarDayIcon className="w-5 h-5 text-primary" />
            {selectedDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
            {isToday(selectedDate) && (
              <Badge variant="secondary">Today</Badge>
            )}
          </h3>

          {dayEvents.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No medicines scheduled for this day
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {dayEvents.map(event => (
                <div
                  key={event.id}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border",
                    event.status === 'taken' && "bg-accent/10 border-accent/20",
                    event.status === 'missed' && "bg-destructive/10 border-destructive/20",
                    event.status === 'skipped' && "bg-muted/50 border-border",
                    event.status === 'pending' && "bg-pill-bg border-border"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "flex items-center justify-center w-8 h-8 rounded-full",
                      event.status === 'taken' && "bg-accent text-accent-foreground",
                      event.status === 'missed' && "bg-destructive text-destructive-foreground",
                      event.status === 'skipped' && "bg-muted text-muted-foreground",
                      event.status === 'pending' && "bg-primary/10 text-primary"
                    )}>
                      {event.status === 'taken' && <CheckCircle className="w-4 h-4" />}
                      {event.status === 'missed' && <XCircle className="w-4 h-4" />}
                      {event.status === 'skipped' && <XCircle className="w-4 h-4" />}
                      {event.status === 'pending' && <Clock className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="font-medium">{event.medicineName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {event.dosage} at {event.time}
                      </p>
                    </div>
                  </div>

                  {event.status === 'pending' && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleTakeMedicine(event.id, 'taken')}
                        className="text-accent border-accent hover:bg-accent hover:text-accent-foreground"
                      >
                        <CheckCircle className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleTakeMedicine(event.id, 'missed')}
                        className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <XCircle className="w-3 h-3" />
                      </Button>
                    </div>
                  )}

                  {event.status !== 'pending' && (
                    <Badge 
                      variant={
                        event.status === 'taken' ? "default" : 
                        event.status === 'missed' ? "destructive" : 
                        "secondary"
                      }
                      className="capitalize"
                    >
                      {event.status}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}