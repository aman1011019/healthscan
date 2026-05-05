import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Camera, 
  Upload, 
  Scan, 
  CheckCircle, 
  AlertCircle,
  Eye,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ocrService } from "@/services/ocrService";
import { Medicine } from "@/types/medicine";

interface PrescriptionScannerProps {
  onMedicinesExtracted: (medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    instructions?: string;
  }>) => void;
  onAddToReminders: (medicine: Partial<Medicine>) => void;
}

export function PrescriptionScanner({ onMedicinesExtracted, onAddToReminders }: PrescriptionScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [extractedText, setExtractedText] = useState("");
  const [extractedMedicines, setExtractedMedicines] = useState<Array<{
    name: string;
    dosage: string;
    frequency: string;
    instructions?: string;
  }>>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Process with OCR
    setIsScanning(true);
    setScanProgress(0);
    setExtractedText("");
    setExtractedMedicines([]);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const text = await ocrService.extractTextFromImage(file);
      
      clearInterval(progressInterval);
      setScanProgress(100);
      
      setExtractedText(text);
      
      // Extract medicines from text
      const medicines = ocrService.extractMedicinesFromText(text);
      setExtractedMedicines(medicines);
      onMedicinesExtracted(medicines);
      
    } catch (error) {
      console.error('OCR failed:', error);
      alert('Failed to scan prescription. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleCameraCapture = () => {
    cameraInputRef.current?.click();
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const addMedicineToReminders = (medicine: typeof extractedMedicines[0]) => {
    // Convert extracted medicine to our Medicine format
    const defaultTimes = {
      'daily': ['08:00'],
      'twice-daily': ['08:00', '20:00'],
      'three-times-daily': ['08:00', '14:00', '20:00'],
      'weekly': ['08:00'],
      'as-needed': []
    };

    const medicineData: Partial<Medicine> = {
      name: medicine.name,
      dosage: medicine.dosage,
      frequency: medicine.frequency as Medicine['frequency'],
      times: defaultTimes[medicine.frequency as keyof typeof defaultTimes] || ['08:00'],
      instructions: medicine.instructions,
      startDate: new Date().toISOString().split('T')[0],
      remainingStock: 30,
      stockAlert: 5,
      color: "#3b82f6",
      shape: "round",
      isActive: true
    };

    onAddToReminders(medicineData);
  };

  return (
    <div className="space-y-6">
      {/* Scanner Interface */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Scan className="w-5 h-5 text-primary" />
          Prescription Scanner
        </h2>
        
        {!previewImage ? (
          <div className="space-y-4">
            <p className="text-muted-foreground text-center">
              Take a photo or upload an image of your prescription to automatically extract medicine information.
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={handleCameraCapture}
                disabled={isScanning}
              >
                <Camera className="w-8 h-8" />
                Take Photo
              </Button>
              
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={handleFileSelect}
                disabled={isScanning}
              >
                <Upload className="w-8 h-8" />
                Upload Image
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <img 
                src={previewImage} 
                alt="Prescription preview" 
                className="w-full max-h-64 object-contain rounded-lg border"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 bg-background/80"
                onClick={() => {
                  setPreviewImage(null);
                  setExtractedText("");
                  setExtractedMedicines([]);
                }}
              >
                ×
              </Button>
            </div>
            
            {!isScanning && extractedMedicines.length === 0 && (
              <Button 
                className="w-full bg-gradient-primary"
                onClick={() => fileInputRef.current?.files?.[0] && handleFileUpload(fileInputRef.current.files[0])}
              >
                <Scan className="w-4 h-4 mr-2" />
                Scan Prescription
              </Button>
            )}
          </div>
        )}
        
        {/* Progress */}
        {isScanning && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Scan className="w-4 h-4 animate-spin text-primary" />
              <span className="text-sm font-medium">Scanning prescription...</span>
            </div>
            <Progress value={scanProgress} className="w-full" />
          </div>
        )}

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
          className="hidden"
        />
        
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
          className="hidden"
        />
      </Card>

      {/* Extracted Text */}
      {extractedText && (
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Eye className="w-4 h-4 text-primary" />
            <h3 className="font-medium">Extracted Text</h3>
          </div>
          <div className="bg-muted p-3 rounded-lg text-sm">
            <pre className="whitespace-pre-wrap font-mono text-xs">
              {extractedText}
            </pre>
          </div>
        </Card>
      )}

      {/* Extracted Medicines */}
      {extractedMedicines.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4 text-accent" />
            <h3 className="font-medium">Found {extractedMedicines.length} Medicine(s)</h3>
          </div>
          
          <div className="space-y-3">
            {extractedMedicines.map((medicine, index) => (
              <div 
                key={index}
                className="flex items-start justify-between p-3 bg-pill-bg rounded-lg"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">
                    {medicine.name}
                  </h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <Badge variant="secondary">{medicine.dosage}</Badge>
                    <Badge variant="outline">{medicine.frequency.replace('-', ' ')}</Badge>
                  </div>
                  {medicine.instructions && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {medicine.instructions}
                    </p>
                  )}
                </div>
                
                <Button 
                  size="sm"
                  variant="outline"
                  onClick={() => addMedicineToReminders(medicine)}
                  className="ml-3"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* No medicines found */}
      {!isScanning && extractedText && extractedMedicines.length === 0 && (
        <Card className="p-4">
          <div className="flex items-center gap-2 text-warning">
            <AlertCircle className="w-4 h-4" />
            <p className="text-sm">
              No medicines were automatically detected. You can manually add medicines using the "Add Medicine" button.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}