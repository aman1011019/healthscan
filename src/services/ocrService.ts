import { createWorker } from 'tesseract.js';

// OCR Service for extracting text from prescription images using Tesseract.js
export class OCRService {
  async extractTextFromImage(imageFile: File): Promise<string> {
    try {
      console.log('Processing image with OCR...');
      
      // Create a Tesseract worker
      const worker = await createWorker('eng');
      
      // Process the image
      const { data: { text } } = await worker.recognize(imageFile);
      
      // Terminate the worker
      await worker.terminate();
      
      console.log('OCR extraction complete');
      
      // Return the extracted text or a message if no text found
      if (!text || text.trim().length === 0) {
        throw new Error('No text detected in the image. Please ensure the image is clear and contains readable text.');
      }
      
      return text;
    } catch (error) {
      console.error('OCR processing failed:', error);
      if (error instanceof Error && error.message.includes('No text detected')) {
        throw error;
      }
      throw new Error('Failed to extract text from image. Please try with a clearer image.');
    }
  }

  extractMedicinesFromText(text: string): Array<{
    name: string;
    dosage: string;
    frequency: string;
    instructions?: string;
  }> {
    const medicines: Array<{
      name: string;
      dosage: string;
      frequency: string;
      instructions?: string;
    }> = [];

    try {
      // Simple regex patterns to extract medicine information
      const lines = text.split('\n');
      
      for (const line of lines) {
        // Look for patterns like "Medicine 500mg - instructions"
        const medicinePattern = /([A-Za-z\s]+)\s+(\d+(?:\.\d+)?(?:mg|mcg|g|ml))\s*[-–—]\s*(.+)/i;
        const match = line.match(medicinePattern);
        
        if (match) {
          const [, name, dosage, instructions] = match;
          
          // Extract frequency from instructions
          let frequency = 'daily';
          const frequencyPatterns = {
            'three times daily': 'three-times-daily',
            'twice daily': 'twice-daily',
            'once daily': 'daily',
            'daily': 'daily',
            'weekly': 'weekly',
            'as needed': 'as-needed'
          };
          
          for (const [pattern, freq] of Object.entries(frequencyPatterns)) {
            if (instructions.toLowerCase().includes(pattern)) {
              frequency = freq;
              break;
            }
          }
          
          medicines.push({
            name: name.trim(),
            dosage: dosage.trim(),
            frequency,
            instructions: instructions.trim()
          });
        }
        
        // Alternative pattern: "• Medicine 500mg"
        const bulletPattern = /[•·*-]\s*([A-Za-z\s]+)\s+(\d+(?:\.\d+)?(?:mg|mcg|g|ml))\s*[-–—]?\s*(.*)?/i;
        const bulletMatch = line.match(bulletPattern);
        
        if (bulletMatch && !match) {
          const [, name, dosage, instructions = ''] = bulletMatch;
          
          let frequency = 'daily';
          if (instructions) {
            const frequencyPatterns = {
              'three times daily': 'three-times-daily',
              'twice daily': 'twice-daily',
              'once daily': 'daily',
              'daily': 'daily',
              'weekly': 'weekly',
              'as needed': 'as-needed'
            };
            
            for (const [pattern, freq] of Object.entries(frequencyPatterns)) {
              if (instructions.toLowerCase().includes(pattern)) {
                frequency = freq;
                break;
              }
            }
          }
          
          medicines.push({
            name: name.trim(),
            dosage: dosage.trim(),
            frequency,
            instructions: instructions.trim()
          });
        }
      }
    } catch (error) {
      console.error('Error parsing medicine text:', error);
    }

    return medicines;
  }

  // Convert frequency text to our app's frequency format
  normalizeFrequency(frequencyText: string): 'daily' | 'twice-daily' | 'three-times-daily' | 'weekly' | 'as-needed' {
    const text = frequencyText.toLowerCase();
    
    if (text.includes('three times') || text.includes('3 times')) return 'three-times-daily';
    if (text.includes('twice') || text.includes('2 times')) return 'twice-daily';
    if (text.includes('weekly') || text.includes('week')) return 'weekly';
    if (text.includes('as needed') || text.includes('prn')) return 'as-needed';
    
    return 'daily';
  }
}

export const ocrService = new OCRService();