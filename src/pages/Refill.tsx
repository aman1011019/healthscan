import { useState, useEffect } from "react";
import { Medicine } from "@/types/medicine";
import { storageService } from "@/services/storageService";
import { MedicineCard } from "@/components/medicine/medicine-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Pill, 
  AlertTriangle, 
  Package, 
  ShoppingCart,
  Plus,
  Minus,
  RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Refill() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [lowStockMedicines, setLowStockMedicines] = useState<Medicine[]>([]);
  const [refillAmounts, setRefillAmounts] = useState<{ [key: string]: number }>({});
  const { toast } = useToast();

  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = () => {
    const loadedMedicines = storageService.getMedicines().filter(m => m.isActive);
    setMedicines(loadedMedicines);
    
    const lowStock = loadedMedicines.filter(
      medicine => medicine.remainingStock <= medicine.stockAlert
    );
    setLowStockMedicines(lowStock);

    // Initialize refill amounts
    const amounts: { [key: string]: number } = {};
    loadedMedicines.forEach(medicine => {
      amounts[medicine.id] = 30; // Default refill amount
    });
    setRefillAmounts(amounts);
  };

  const handleRefill = (medicineId: string) => {
    const medicine = medicines.find(m => m.id === medicineId);
    const refillAmount = refillAmounts[medicineId] || 30;
    
    if (!medicine) return;

    const newStock = medicine.remainingStock + refillAmount;
    storageService.updateMedicineStock(medicineId, newStock);
    
    loadMedicines();
    
    toast({
      title: "Stock updated",
      description: `${medicine.name} stock increased by ${refillAmount} pills.`,
    });
  };

  const updateRefillAmount = (medicineId: string, amount: number) => {
    setRefillAmounts(prev => ({
      ...prev,
      [medicineId]: Math.max(1, amount)
    }));
  };

  const calculateDaysRemaining = (medicine: Medicine) => {
    if (medicine.times.length === 0) return 0;
    
    const dailyConsumption = medicine.times.length;
    return Math.floor(medicine.remainingStock / dailyConsumption);
  };

  const getStockStatus = (medicine: Medicine) => {
    const daysRemaining = calculateDaysRemaining(medicine);
    
    if (daysRemaining <= 0) {
      return { label: "Out of stock", variant: "destructive" as const, urgent: true };
    } else if (daysRemaining <= 3) {
      return { label: "Critical", variant: "destructive" as const, urgent: true };
    } else if (daysRemaining <= 7) {
      return { label: "Low", variant: "outline" as const, urgent: false };
    } else {
      return { label: "Good", variant: "secondary" as const, urgent: false };
    }
  };

  const sortedMedicines = medicines.sort((a, b) => {
    const daysA = calculateDaysRemaining(a);
    const daysB = calculateDaysRemaining(b);
    return daysA - daysB;
  });

  return (
    <div className="container max-w-4xl mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Package className="w-6 h-6 text-primary" />
          Medicine Refills
        </h1>
      </div>

      {/* Stock Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-primary" />
            <div>
              <p className="text-2xl font-bold text-foreground">{medicines.length}</p>
              <p className="text-sm text-muted-foreground">Total Medicines</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <div>
              <p className="text-2xl font-bold text-warning">{lowStockMedicines.length}</p>
              <p className="text-sm text-muted-foreground">Low Stock</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-accent" />
            <div>
              <p className="text-2xl font-bold text-accent">
                {medicines.filter(m => calculateDaysRemaining(m) > 7).length}
              </p>
              <p className="text-sm text-muted-foreground">Well Stocked</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-destructive" />
            <div>
              <p className="text-2xl font-bold text-destructive">
                {medicines.filter(m => calculateDaysRemaining(m) <= 0).length}
              </p>
              <p className="text-sm text-muted-foreground">Out of Stock</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Critical Stock Alert */}
      {lowStockMedicines.length > 0 && (
        <Card className="p-4 border-warning bg-warning/5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium text-foreground mb-2">
                {lowStockMedicines.length} medicine{lowStockMedicines.length > 1 ? 's' : ''} need{lowStockMedicines.length === 1 ? 's' : ''} refilling
              </h3>
              <div className="flex flex-wrap gap-2">
                {lowStockMedicines.map(medicine => (
                  <Badge key={medicine.id} variant="outline" className="text-warning border-warning">
                    {medicine.name} ({medicine.remainingStock} left)
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Medicine List */}
      <Card className="p-4">
        <h2 className="text-lg font-semibold mb-4">All Medicines</h2>
        
        {medicines.length === 0 ? (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No active medicines to manage
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedMedicines.map(medicine => {
              const daysRemaining = calculateDaysRemaining(medicine);
              const stockStatus = getStockStatus(medicine);
              const refillAmount = refillAmounts[medicine.id] || 30;

              return (
                <div
                  key={medicine.id}
                  className={cn(
                    "p-4 rounded-lg border transition-all",
                    stockStatus.urgent && "border-warning bg-warning/5"
                  )}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-12 h-12 flex items-center justify-center rounded-full border-2",
                        stockStatus.urgent 
                          ? "bg-warning/10 border-warning/20" 
                          : "bg-pill-bg border-primary/20"
                      )}>
                        <Pill 
                          className="w-6 h-6" 
                          style={{ color: medicine.color }}
                        />
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {medicine.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {medicine.dosage} • {medicine.frequency.replace('-', ' ')}
                        </p>
                        
                        <div className="flex items-center gap-2">
                          <Badge variant={stockStatus.variant}>
                            {stockStatus.label}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stock Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Current stock</span>
                      <span className={cn(
                        "font-medium",
                        stockStatus.urgent ? "text-warning" : "text-foreground"
                      )}>
                        {medicine.remainingStock} pills
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={cn(
                          "h-2 rounded-full transition-all duration-300",
                          stockStatus.urgent ? "bg-warning" : "bg-primary"
                        )}
                        style={{ 
                          width: `${Math.max(5, Math.min(100, (medicine.remainingStock / 60) * 100))}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Refill Controls */}
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Refill amount:</span>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateRefillAmount(medicine.id, refillAmount - 10)}
                        disabled={refillAmount <= 10}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      
                      <Input
                        type="number"
                        min="1"
                        max="999"
                        value={refillAmount}
                        onChange={(e) => updateRefillAmount(medicine.id, parseInt(e.target.value) || 1)}
                        className="w-20 text-center"
                      />
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateRefillAmount(medicine.id, refillAmount + 10)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    
                    <Button
                      onClick={() => handleRefill(medicine.id)}
                      className={cn(
                        "ml-auto",
                        stockStatus.urgent 
                          ? "bg-gradient-warning hover:opacity-90" 
                          : "bg-gradient-primary hover:opacity-90"
                      )}
                    >
                      <Package className="w-4 h-4 mr-2" />
                      Refill Stock
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Refill Tips */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
        <h3 className="font-medium text-foreground mb-2">💡 Refill Tips</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Set up automatic refill reminders when stock is low</li>
          <li>• Keep track of prescription expiration dates</li>
          <li>• Order refills before you completely run out</li>
          <li>• Store medicines in a cool, dry place to maintain effectiveness</li>
        </ul>
      </Card>
    </div>
  );
}