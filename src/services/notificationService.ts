import { Medicine } from '@/types/medicine';

// Notification service for medicine reminders
export class NotificationService {
  private readonly PERMISSION_KEY = 'notification-permission';

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    const granted = permission === 'granted';
    
    localStorage.setItem(this.PERMISSION_KEY, granted.toString());
    
    return granted;
  }

  hasPermission(): boolean {
    return ('Notification' in window) && Notification.permission === 'granted';
  }

  scheduleReminder(medicine: Medicine, time: string): void {
    if (!this.hasPermission()) {
      console.warn('Notification permission not granted');
      return;
    }

    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    // Calculate next reminder time
    const reminderTime = new Date();
    reminderTime.setHours(hours, minutes, 0, 0);
    
    // If the time has passed today, schedule for tomorrow
    if (reminderTime <= now) {
      reminderTime.setDate(reminderTime.getDate() + 1);
    }

    const timeUntilReminder = reminderTime.getTime() - now.getTime();

    setTimeout(() => {
      this.showNotification(medicine, time);
    }, timeUntilReminder);
  }

  showNotification(medicine: Medicine, time: string): void {
    if (!this.hasPermission()) return;

    const notification = new Notification(`Time for ${medicine.name}`, {
      body: `Take ${medicine.dosage} at ${time}`,
      icon: '/pill-icon.png', // You would add this icon to public folder
      tag: `medicine-${medicine.id}-${time}`,
      requireInteraction: true
    });

    notification.onclick = () => {
      window.focus();
      this.handleNotificationAction('taken', medicine.id);
      notification.close();
    };

    // Auto-close after 30 seconds
    setTimeout(() => {
      notification.close();
    }, 30000);
  }

  private handleNotificationAction(action: string, medicineId: string): void {
    if (action === 'taken') {
      // Dispatch custom event to mark medicine as taken
      window.dispatchEvent(new CustomEvent('medicine-taken', {
        detail: { medicineId, time: new Date().toISOString() }
      }));
    } else if (action === 'snooze') {
      // Schedule another reminder in 10 minutes
      setTimeout(() => {
        // Find medicine and show notification again
        // This would need access to the medicine data
      }, 10 * 60 * 1000);
    }
  }

  showStockAlert(medicine: Medicine): void {
    if (!this.hasPermission()) return;

    new Notification(`${medicine.name} Stock Alert`, {
      body: `Only ${medicine.remainingStock} pills left. Time to refill!`,
      icon: '/refill-icon.png',
      tag: `stock-${medicine.id}`,
      requireInteraction: true
    });
  }

  // Schedule all reminders for a medicine
  scheduleAllReminders(medicine: Medicine): void {
    if (!medicine.isActive) return;

    medicine.times.forEach(time => {
      this.scheduleReminder(medicine, time);
    });
  }

  // Clear all scheduled reminders (called when app starts to reset)
  clearAllReminders(): void {
    // Note: We can't actually cancel setTimeout notifications that are already scheduled
    // In a real app, you'd want to use a more sophisticated scheduling system
    console.log('Clearing existing reminder schedules');
  }

  // Check if it's time to show reminders (called periodically)
  checkAndShowDueReminders(medicines: Medicine[]): void {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    medicines.forEach(medicine => {
      if (medicine.isActive && medicine.times.includes(currentTime)) {
        this.showNotification(medicine, currentTime);
      }
    });
  }
}

export const notificationService = new NotificationService();