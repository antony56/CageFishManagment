import { Injectable } from '@angular/core';
import { Cage, CageService } from './cage.service';
import { StockingService } from './stocking.service';

// A mortality entry for a specific cage on a specific date.
export interface MortalityEntry {
  cageId: number;
  count: number;
}

// All mortality entries for a given date (yyyy-MM-dd).
export interface MortalityRecord {
  date: string; // yyyy-MM-dd
  entries: MortalityEntry[];
}

@Injectable({ providedIn: 'root' })
export class MortalityService {
  // LocalStorage key used to persist data in the browser
  private storageKey = 'mortalities';

  constructor(
    private cageService: CageService,
    private stockingService: StockingService
  ) {}

  // Read all records from LocalStorage
  private getAll(): MortalityRecord[] {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  // Public read-only accessor (useful for reports or debugging)
  getAllPublic(): MortalityRecord[] {
    return this.getAll();
  }

  // Persist all records back to LocalStorage
  private saveAll(records: MortalityRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records));
  }

  // Get the record for a specific date key
  getByDate(dateKey: string): MortalityRecord | null {
    return this.getAll().find(r => r.date === dateKey) ?? null;
  }

  // Insert or update a mortality entry, or delete it if the count is 0.
  upsertEntry(dateKey: string, cageId: number, count: number): void {
    const all = this.getAll();
    let record = all.find(r => r.date === dateKey);
    if (!record) {
      record = { date: dateKey, entries: [] };
      all.push(record);
    }
    const idx = record.entries.findIndex(e => e.cageId === cageId);
    if (count <= 0) {
      if (idx >= 0) record.entries.splice(idx, 1);
    } else if (idx >= 0) {
      record.entries[idx] = { cageId, count };
    } else {
      record.entries.push({ cageId, count });
    }
    this.saveAll(all);
  }

  // Returns candidate cages for the date: those with stocking the same day or
  // that already have mortality entries. The current screen shows all cages to
  // make bulk input fast, and it can be narrowed later once inventory filters exist.
  getCandidateCages(dateKey: string): Cage[] {
    const cages = this.cageService.getCages();

    const stockedIds = new Set(
      (this.stockingService.getByDate(dateKey)?.entries ?? []).map(e => e.cageId)
    );
    const mortalityIds = new Set(
      (this.getByDate(dateKey)?.entries ?? []).map(e => e.cageId)
    );

    const ids = new Set<number>([...Array.from(stockedIds), ...Array.from(mortalityIds)]);
    return cages.filter(c => ids.has(c.id));
  }
}


