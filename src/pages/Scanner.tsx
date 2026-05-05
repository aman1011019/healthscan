import { useState } from "react";
import { Medicine } from "@/types/medicine";
import { storageService } from "@/services/storageService";
import { PrescriptionScanner } from "@/components/ocr/prescription-scanner";
import { AddMedicineDialog } from "@/components/medicine/add-medicine-dialog";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  Scan, 
  FileText, 
  AlertCircle,
  CheckCircle,
  Lightbulb
} from "lucide-react";

export default function Scanner() {
  const [extractedMedicines, setExtractedMedicines] = useState<Array<{
    name: string;
    dosage: string;
    frequency: string;
    instructions?: string;
  }>>([]);
  const { toast } = useToast();

  const handleMedicinesExtracted = (medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    instructions?: string;
  }>) => {
    setExtractedMedicines(medicines);
  };

  const handleAddToReminders = (medicineData: Partial<Medicine>) => {
    const now = new Date().toISOString();
    
    const medicine: Medicine = {
      id: storageService.generateId(),
      name: medicineData.name!,
      dosage: medicineData.dosage!,
      frequency: medicineData.frequency!,
      times: medicineData.times || ['08:00'],
      startDate: medicineData.startDate || new Date().toISOString().split('T')[0],
      endDate: medicineData.endDate,
      instructions: medicineData.instructions,
      remainingStock: medicineData.remainingStock || 30,
      stockAlert: medicineData.stockAlert || 5,
      color: medicineData.color || "#3b82f6",
      shape: medicineData.shape || "round",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    storageService.saveMedicine(medicine);
    
    toast({
      title: "Medicine added",
      description: `${medicine.name} has been added to your reminders.`,
    });
  };

  return (
    <div className="container max-w-4xl mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Scan className="w-6 h-6 text-primary" />
          Prescription Scanner
        </h1>
      </div>

      {/* Tips Card */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <h3 className="font-medium text-foreground mb-2">Tips for Better Scanning</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Ensure good lighting and clear, focused images</li>
              <li>• Include the entire prescription in the frame</li>
              <li>• Make sure text is readable and not blurry</li>
              <li>• Review extracted information before adding to reminders</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Scanner Component */}
      <PrescriptionScanner
        onMedicinesExtracted={handleMedicinesExtracted}
        onAddToReminders={handleAddToReminders}
      />

      {/* How it Works */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          How OCR Scanning Works
        </h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Scan className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-medium mb-2">1. Capture</h3>
            <p className="text-sm text-muted-foreground">
              Take a photo or upload an image of your prescription document.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-medium mb-2">2. Extract</h3>
            <p className="text-sm text-muted-foreground">
              Our OCR technology reads and extracts medicine information from the image.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-medium mb-2">3. Add</h3>
            <p className="text-sm text-muted-foreground">
              Review and add the extracted medicines to your reminder schedule.
            </p>
          </div>
        </div>
      </Card>

      {/* Important Note */}
      <Card className="p-4 border-warning bg-warning/5">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-warning mt-0.5" />
          <div>
            <h3 className="font-medium text-foreground mb-1">Important Notice</h3>
            <p className="text-sm text-muted-foreground">
              Always verify the extracted information with your original prescription. 
              This tool is designed to assist you but should not replace professional medical advice. 
              Consult your healthcare provider for any questions about your medications.
            </p>
          </div>
        </div>
      </Card>

      {/* Manual Add Option */}
      <Card className="p-6 text-center">
        <h3 className="text-lg font-medium mb-2">Can't scan your prescription?</h3>
        <p className="text-muted-foreground mb-4">
          You can always add medicines manually with all the details you need.
        </p>
        <AddMedicineDialog onSave={handleAddToReminders} />
      </Card>
    </div>
  );
}