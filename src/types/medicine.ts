export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: 'daily' | 'twice-daily' | 'three-times-daily' | 'weekly' | 'as-needed';
  times: string[]; // Array of times like ["08:00", "12:00", "20:00"]
  startDate: string;
  endDate?: string;
  instructions?: string;
  remainingStock: number;
  stockAlert: number; // Alert when stock is below this number
  color: string; // For visual identification
  shape: 'round' | 'oval' | 'square' | 'capsule';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineIntake {
  id: string;
  medicineId: string;
  scheduledTime: string;
  actualTime?: string;
  status: 'pending' | 'taken' | 'missed' | 'skipped';
  date: string;
  notes?: string;
  createdAt: string;
}

export interface Prescription {
  id: string;
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration?: string;
    instructions?: string;
  }>;
  scannedImage?: string;
  extractedText?: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  medicineId: string;
  medicineName: string;
  time: string;
  status: 'pending' | 'taken' | 'missed' | 'skipped';
  date: string;
  dosage: string;
}