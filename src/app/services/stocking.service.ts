import { Injectable } from '@angular/core';
import { Cage, CageService } from './cage.service';

// One stocking entry per cage for a specific date.
export interface StockingEntry {
  cageId: number;
  fishNo: number; // integer count
}

// All stocking entries for a specific date (yyyy-MM-dd).
export interface StockingRecord {
  date: string; // yyyy-MM-dd
  entries: StockingEntry[];
}

@Injectable({ providedIn: 'root' })
export class StockingService {
  // LocalStorage key used to persist stocking data
  private storageKey = 'stockings';

  constructor(private cageService: CageService) {}

  // Utility: converts a Date to yyyy-MM-dd string.
  formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = `${date.getMonth() + 1}`.padStart(2, '0');
    const d = `${date.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // Read all stocking records from LocalStorage
  private getAll(): StockingRecord[] {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
    }

  // Public read of all records (useful for reports).
  getAllPublic(): StockingRecord[] {
    return this.getAll();
  }

  // Persist all stocking records
  private saveAll(records: StockingRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records));
  }

  // Get the stocking record by date key
  getByDate(dateKey: string): StockingRecord | null {
    return this.getAll().find(r => r.date === dateKey) ?? null;
  }

  // Insert, update, or delete (if 0) a stocking entry for a cage and date.
  upsertEntry(dateKey: string, cageId: number, fishNo: number): void {
    const all = this.getAll();
    let record = all.find(r => r.date === dateKey);
    if (!record) {
      record = { date: dateKey, entries: [] };
      all.push(record);
    }
    const idx = record.entries.findIndex(e => e.cageId === cageId);
    if (fishNo <= 0) {
      if (idx >= 0) {
        record.entries.splice(idx, 1);
      }
    } else if (idx >= 0) {
      record.entries[idx] = { cageId, fishNo };
    } else {
      record.entries.push({ cageId, fishNo });
    }
    this.saveAll(all);
  }

  // Returns cages that do not have a stocking entry for the given date.
  getEmptyCagesForDate(dateKey: string): Cage[] {
    const cages = this.cageService.getCages();
    const record = this.getByDate(dateKey);
    const usedIds = new Set((record?.entries ?? []).map(e => e.cageId));
    return cages.filter(c => !usedIds.has(c.id));
  }
}


