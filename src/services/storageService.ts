import { Medicine, MedicineIntake, Prescription } from '@/types/medicine';

// LocalStorage service for managing medicine data
class StorageService {
  private readonly MEDICINES_KEY = 'medicines';
  private readonly INTAKES_KEY = 'intakes';
  private readonly PRESCRIPTIONS_KEY = 'prescriptions';

  // Medicine operations
  getMedicines(): Medicine[] {
    const stored = localStorage.getItem(this.MEDICINES_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  saveMedicine(medicine: Medicine): void {
    const medicines = this.getMedicines();
    const existingIndex = medicines.findIndex(m => m.id === medicine.id);
    
    if (existingIndex >= 0) {
      medicines[existingIndex] = { ...medicine, updatedAt: new Date().toISOString() };
    } else {
      medicines.push(medicine);
    }
    
    localStorage.setItem(this.MEDICINES_KEY, JSON.stringify(medicines));
  }

  deleteMedicine(medicineId: string): void {
    const medicines = this.getMedicines().filter(m => m.id !== medicineId);
    localStorage.setItem(this.MEDICINES_KEY, JSON.stringify(medicines));
    
    // Also remove related intakes
    const intakes = this.getIntakes().filter(i => i.medicineId !== medicineId);
    localStorage.setItem(this.INTAKES_KEY, JSON.stringify(intakes));
  }

  updateMedicineStock(medicineId: string, newStock: number): void {
    const medicines = this.getMedicines();
    const medicineIndex = medicines.findIndex(m => m.id === medicineId);
    
    if (medicineIndex >= 0) {
      medicines[medicineIndex].remainingStock = newStock;
      medicines[medicineIndex].updatedAt = new Date().toISOString();
      localStorage.setItem(this.MEDICINES_KEY, JSON.stringify(medicines));
    }
  }

  // Intake operations
  getIntakes(): MedicineIntake[] {
    const stored = localStorage.getItem(this.INTAKES_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  saveIntake(intake: MedicineIntake): void {
    const intakes = this.getIntakes();
    const existingIndex = intakes.findIndex(i => i.id === intake.id);
    
    if (existingIndex >= 0) {
      intakes[existingIndex] = intake;
    } else {
      intakes.push(intake);
    }
    
    localStorage.setItem(this.INTAKES_KEY, JSON.stringify(intakes));
  }

  getIntakesByDate(date: string): MedicineIntake[] {
    return this.getIntakes().filter(intake => intake.date === date);
  }

  getIntakesByMedicine(medicineId: string): MedicineIntake[] {
    return this.getIntakes().filter(intake => intake.medicineId === medicineId);
  }

  // Prescription operations
  getPrescriptions(): Prescription[] {
    const stored = localStorage.getItem(this.PRESCRIPTIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  savePrescription(prescription: Prescription): void {
    const prescriptions = this.getPrescriptions();
    prescriptions.push(prescription);
    localStorage.setItem(this.PRESCRIPTIONS_KEY, JSON.stringify(prescriptions));
  }

  // Utility methods
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  exportData(): string {
    const data = {
      medicines: this.getMedicines(),
      intakes: this.getIntakes(),
      prescriptions: this.getPrescriptions(),
      exportDate: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.medicines) {
        localStorage.setItem(this.MEDICINES_KEY, JSON.stringify(data.medicines));
      }
      if (data.intakes) {
        localStorage.setItem(this.INTAKES_KEY, JSON.stringify(data.intakes));
      }
      if (data.prescriptions) {
        localStorage.setItem(this.PRESCRIPTIONS_KEY, JSON.stringify(data.prescriptions));
      }
      
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  clearAllData(): void {
    localStorage.removeItem(this.MEDICINES_KEY);
    localStorage.removeItem(this.INTAKES_KEY);
    localStorage.removeItem(this.PRESCRIPTIONS_KEY);
  }
}

export const storageService = new StorageService();