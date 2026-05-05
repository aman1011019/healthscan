import { useState, useEffect } from "react";
import { Medicine } from "@/types/medicine";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddMedicineDialogProps {
  trigger?: React.ReactNode;
  onSave: (medicine: Medicine) => void;
  editMedicine?: Medicine;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const MEDICINE_COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#84cc16", // lime
  "#f97316", // orange
];

const FREQUENCY_OPTIONS = [
  { value: "daily", label: "Once daily", times: ["08:00"] },
  { value: "twice-daily", label: "Twice daily", times: ["08:00", "20:00"] },
  { value: "three-times-daily", label: "Three times daily", times: ["08:00", "14:00", "20:00"] },
  { value: "weekly", label: "Weekly", times: ["08:00"] },
  { value: "as-needed", label: "As needed", times: [] },
];

export function AddMedicineDialog({ trigger, onSave, editMedicine, open: controlledOpen, onOpenChange }: AddMedicineDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  const [formData, setFormData] = useState<Partial<Medicine>>({
    name: "",
    dosage: "",
    frequency: "daily",
    times: ["08:00"],
    startDate: new Date().toISOString().split('T')[0],
    endDate: "",
    instructions: "",
    remainingStock: 30,
    stockAlert: 5,
    color: MEDICINE_COLORS[0],
    shape: "round",
    isActive: true,
  });

  // Update form data when editMedicine changes
  useEffect(() => {
    if (editMedicine) {
      setFormData({
        name: editMedicine.name,
        dosage: editMedicine.dosage,
        frequency: editMedicine.frequency,
        times: editMedicine.times,
        startDate: editMedicine.startDate,
        endDate: editMedicine.endDate || "",
        instructions: editMedicine.instructions || "",
        remainingStock: editMedicine.remainingStock,
        stockAlert: editMedicine.stockAlert,
        color: editMedicine.color,
        shape: editMedicine.shape,
        isActive: editMedicine.isActive,
      });
    } else {
      setFormData({
        name: "",
        dosage: "",
        frequency: "daily",
        times: ["08:00"],
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        instructions: "",
        remainingStock: 30,
        stockAlert: 5,
        color: MEDICINE_COLORS[0],
        shape: "round",
        isActive: true,
      });
    }
  }, [editMedicine]);

  const handleFrequencyChange = (frequency: string) => {
    const option = FREQUENCY_OPTIONS.find(opt => opt.value === frequency);
    setFormData(prev => ({
      ...prev,
      frequency: frequency as Medicine['frequency'],
      times: option?.times || []
    }));
  };

  const addTimeSlot = () => {
    setFormData(prev => ({
      ...prev,
      times: [...(prev.times || []), "08:00"]
    }));
  };

  const removeTimeSlot = (index: number) => {
    setFormData(prev => ({
      ...prev,
      times: (prev.times || []).filter((_, i) => i !== index)
    }));
  };

  const updateTimeSlot = (index: number, time: string) => {
    setFormData(prev => ({
      ...prev,
      times: (prev.times || []).map((t, i) => i === index ? time : t)
    }));
  };

  const handleSave = () => {
    if (!formData.name || !formData.dosage) return;

    const now = new Date().toISOString();
    const medicine: Medicine = {
      id: editMedicine?.id || Date.now().toString(36) + Math.random().toString(36).substr(2),
      name: formData.name,
      dosage: formData.dosage,
      frequency: formData.frequency || "daily",
      times: formData.times || [],
      startDate: formData.startDate || new Date().toISOString().split('T')[0],
      endDate: formData.endDate || undefined,
      instructions: formData.instructions || undefined,
      remainingStock: formData.remainingStock || 30,
      stockAlert: formData.stockAlert || 5,
      color: formData.color || MEDICINE_COLORS[0],
      shape: formData.shape || "round",
      isActive: formData.isActive !== undefined ? formData.isActive : true,
      createdAt: editMedicine?.createdAt || now,
      updatedAt: now,
    };

    onSave(medicine);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-gradient-primary">
            <Plus className="w-4 h-4 mr-2" />
            Add Medicine
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editMedicine ? "Edit Medicine" : "Add New Medicine"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Medicine Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Amoxicillin"
              />
            </div>
            <div>
              <Label htmlFor="dosage">Dosage</Label>
              <Input
                id="dosage"
                value={formData.dosage}
                onChange={(e) => setFormData(prev => ({ ...prev, dosage: e.target.value }))}
                placeholder="e.g., 500mg"
              />
            </div>
          </div>

          {/* Frequency */}
          <div>
            <Label htmlFor="frequency">Frequency</Label>
            <Select 
              value={formData.frequency} 
              onValueChange={handleFrequencyChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Time slots */}
          {formData.frequency !== "as-needed" && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Times</Label>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm"
                  onClick={addTimeSlot}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Time
                </Button>
              </div>
              <div className="space-y-2">
                {(formData.times || []).map((time, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => updateTimeSlot(index, e.target.value)}
                      className="flex-1"
                    />
                    {(formData.times || []).length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTimeSlot(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date (optional)</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
          </div>

          {/* Stock Management */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="stock">Current Stock</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={formData.remainingStock}
                onChange={(e) => setFormData(prev => ({ ...prev, remainingStock: parseInt(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <Label htmlFor="alert">Low Stock Alert</Label>
              <Input
                id="alert"
                type="number"
                min="1"
                value={formData.stockAlert}
                onChange={(e) => setFormData(prev => ({ ...prev, stockAlert: parseInt(e.target.value) || 5 }))}
              />
            </div>
          </div>

          {/* Visual Customization */}
          <div className="space-y-3">
            <Label>Medicine Color</Label>
            <div className="flex flex-wrap gap-2">
              {MEDICINE_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  className={cn(
                    "w-8 h-8 rounded-full border-2 transition-all",
                    formData.color === color 
                      ? "border-foreground scale-110" 
                      : "border-border hover:scale-105"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData(prev => ({ ...prev, color }))}
                />
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="shape">Pill Shape</Label>
            <Select 
              value={formData.shape} 
              onValueChange={(value) => setFormData(prev => ({ 
                ...prev, 
                shape: value as Medicine['shape'] 
              }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="round">Round</SelectItem>
                <SelectItem value="oval">Oval</SelectItem>
                <SelectItem value="square">Square</SelectItem>
                <SelectItem value="capsule">Capsule</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Instructions */}
          <div>
            <Label htmlFor="instructions">Instructions (optional)</Label>
            <Textarea
              id="instructions"
              value={formData.instructions}
              onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
              placeholder="Take with food, avoid alcohol, etc."
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              className="flex-1 bg-gradient-primary"
              onClick={handleSave}
              disabled={!formData.name || !formData.dosage}
            >
              {editMedicine ? "Update" : "Add"} Medicine
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}