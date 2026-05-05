import { useState, useEffect } from "react";
import { Medicine, MedicineIntake, CalendarEvent } from "@/types/medicine";
import { storageService } from "@/services/storageService";
import { notificationService } from "@/services/notificationService";
import { MedicineCard } from "@/components/medicine/medicine-card";
import { AddMedicineDialog } from "@/components/medicine/add-medicine-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Pill
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [todayEvents, setTodayEvents] = useState<CalendarEvent[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadMedicines();
    loadTodayEvents();
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    // Check for due reminders every minute
    const interval = setInterval(() => {
      notificationService.checkAndShowDueReminders(medicines);
    }, 60000);

    return () => clearInterval(interval);
  }, [medicines]);

  const loadMedicines = () => {
    const loadedMedicines = storageService.getMedicines();
    setMedicines(loadedMedicines);
    
    // Schedule notifications for active medicines
    loadedMedicines.forEach(medicine => {
      if (medicine.isActive) {
        notificationService.scheduleAllReminders(medicine);
      }
    });
  };

  const loadTodayEvents = () => {
    const today = new Date().toISOString().split('T')[0];
    const intakes = storageService.getIntakesByDate(today);
    const medicines = storageService.getMedicines();
    
    const events: CalendarEvent[] = [];
    
    medicines.forEach(medicine => {
      if (!medicine.isActive) return;
      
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
          date: today,
          dosage: medicine.dosage
        });
      });
    });
    
    events.sort((a, b) => a.time.localeCompare(b.time));
    setTodayEvents(events);
    
    const pending = events.filter(event => event.status === 'pending').length;
    setPendingCount(pending);
  };

  const requestNotificationPermission = async () => {
    const granted = await notificationService.requestPermission();
    if (granted) {
      toast({
        title: "Notifications enabled",
        description: "You'll receive reminders when it's time to take your medicines.",
      });
    }
  };

  const handleSaveMedicine = (medicine: Medicine) => {
    storageService.saveMedicine(medicine);
    loadMedicines();
    loadTodayEvents();
    setEditingMedicine(undefined);
    setIsDialogOpen(false);
    toast({
      title: editingMedicine ? "Medicine updated" : "Medicine saved",
      description: editingMedicine 
        ? `${medicine.name} has been updated.`
        : `${medicine.name} has been added to your reminders.`,
    });
  };

  const handleEditMedicine = (medicine: Medicine) => {
    setEditingMedicine(medicine);
    setIsDialogOpen(true);
  };

  const handleDeleteMedicine = (medicineId: string) => {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;
    
    storageService.deleteMedicine(medicineId);
    loadMedicines();
    loadTodayEvents();
    toast({
      title: "Medicine deleted",
      description: `${medicine.name} has been removed from your reminders.`,
    });
  };

  const handleRefillMedicine = (medicineId: string, amount: number) => {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;
    
    const newStock = medicine.remainingStock + amount;
    storageService.updateMedicineStock(medicineId, newStock);
    loadMedicines();
    toast({
      title: "Stock refilled",
      description: `${medicine.name} stock updated to ${newStock} units.`,
    });
  };

  const handleTakeMedicine = (eventId: string) => {
    const event = todayEvents.find(e => e.id === eventId);
    if (!event) return;

    const intake: MedicineIntake = {
      id: storageService.generateId(),
      medicineId: event.medicineId,
      scheduledTime: event.time,
      actualTime: new Date().toTimeString().substring(0, 5),
      status: 'taken',
      date: event.date,
      createdAt: new Date().toISOString()
    };

    storageService.saveIntake(intake);
    loadTodayEvents();

    // Update medicine stock
    const medicine = medicines.find(m => m.id === event.medicineId);
    if (medicine) {
      const newStock = Math.max(0, medicine.remainingStock - 1);
      storageService.updateMedicineStock(medicine.id, newStock);
      
      // Show low stock alert if needed
      if (newStock <= medicine.stockAlert && newStock > 0) {
        notificationService.showStockAlert({
          ...medicine,
          remainingStock: newStock
        });
      }
    }

    toast({
      title: "Medicine taken",
      description: `${event.medicineName} marked as taken.`,
    });
  };

  const getNextDose = (medicine: Medicine) => {
    if (!medicine.isActive || medicine.times.length === 0) return undefined;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Find next upcoming time today
    const upcomingToday = medicine.times.find(time => time > currentTime);
    
    if (upcomingToday) {
      return { time: upcomingToday, isToday: true };
    }
    
    // If no more times today, return first time tomorrow
    return { time: medicine.times[0], isToday: false };
  };

  const upcomingEvents = todayEvents
    .filter(event => event.status === 'pending')
    .slice(0, 3);

  return (
    <div className="container max-w-4xl mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}!
          </h1>
          <p className="text-muted-foreground">
            {pendingCount > 0 
              ? `You have ${pendingCount} pending reminder${pendingCount > 1 ? 's' : ''} today`
              : "All caught up for today!"
            }
          </p>
        </div>
        <AddMedicineDialog 
          onSave={handleSaveMedicine}
          editMedicine={editingMedicine}
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setEditingMedicine(undefined);
          }}
        />
      </div>

      {/* Today's Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-primary" />
            <div>
              <p className="text-2xl font-bold text-foreground">{medicines.length}</p>
              <p className="text-sm text-muted-foreground">Medicines</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-warning" />
            <div>
              <p className="text-2xl font-bold text-warning">{pendingCount}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-accent" />
            <div>
              <p className="text-2xl font-bold text-accent">
                {todayEvents.filter(e => e.status === 'taken').length}
              </p>
              <p className="text-sm text-muted-foreground">Taken</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <div>
              <p className="text-2xl font-bold text-destructive">
                {medicines.filter(m => m.remainingStock <= m.stockAlert).length}
              </p>
              <p className="text-sm text-muted-foreground">Low Stock</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Upcoming Reminders */}
      {upcomingEvents.length > 0 && (
        <Card className="p-4">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-primary" />
            Upcoming Today
          </h2>
          <div className="space-y-3">
            {upcomingEvents.map(event => (
              <div
                key={event.id}
                className="flex items-center justify-between p-3 bg-pill-bg rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground">
                      {event.medicineName}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {event.dosage} at {event.time}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleTakeMedicine(event.id)}
                  className="bg-gradient-success hover:opacity-90"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Take
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* My Medicines */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">My Medicines</h2>
          {medicines.length > 0 && (
            <Badge variant="secondary">
              {medicines.filter(m => m.isActive).length} active
            </Badge>
          )}
        </div>
        
        {medicines.length === 0 ? (
          <Card className="p-8 text-center">
            <Pill className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No medicines added yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your first medicine to start tracking your medication schedule.
            </p>
            <AddMedicineDialog 
              trigger={
                <Button className="bg-gradient-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Medicine
                </Button>
              }
              onSave={handleSaveMedicine}
              editMedicine={editingMedicine}
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) setEditingMedicine(undefined);
              }}
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {medicines.map(medicine => (
              <MedicineCard
                key={medicine.id}
                medicine={medicine}
                nextDose={getNextDose(medicine)}
                onTake={() => {
                  const nextTime = getNextDose(medicine)?.time;
                  if (nextTime) {
                    const eventId = `${medicine.id}-${nextTime}`;
                    handleTakeMedicine(eventId);
                  }
                }}
                onEdit={() => handleEditMedicine(medicine)}
                onDelete={() => handleDeleteMedicine(medicine.id)}
                onRefill={() => handleRefillMedicine(medicine.id, 30)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}