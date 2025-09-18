import { Injectable } from '@angular/core';

// Domain model for a cage.
// `code` is the human-friendly sequential display code (001, 002, …).
export interface Cage {
  id: number;
  name: string;
  code?: string; // human-friendly sequential code like 001, 002
}

@Injectable({
  providedIn: 'root'
})
export class CageService {
  private storageKey = 'cages';

  constructor() {}

  // Returns all cages from LocalStorage.
  // If older records are missing `code`, backfill sequential codes to keep the UI consistent.
  getCages(): Cage[] {
    const data = localStorage.getItem(this.storageKey);
    const cages: Cage[] = data ? JSON.parse(data) : [];
    // Backfill codes for older data
    if (cages.some(c => !c.code)) {
      let counter = 1;
      for (const cage of cages) {
        if (!cage.code) {
          cage.code = this.formatCode(counter);
        }
        counter++;
      }
      localStorage.setItem(this.storageKey, JSON.stringify(cages));
    }
    return cages;
  }

  // Creates a new cage and assigns the next sequential `code` for clarity in the UI.
  addCage(name: string) {
    const cages = this.getCages();
    const newCage: Cage = {
      id: new Date().getTime(),
      name,
      code: this.getNextCode(cages)
    };
    cages.push(newCage);
    localStorage.setItem(this.storageKey, JSON.stringify(cages));
  }

  // Updates only the `name`, keeping the stable `code` unchanged.
  updateCage(id: number, name: string) {
    const cages = this.getCages().map(c => c.id === id ? { ...c, name } : c);
    localStorage.setItem(this.storageKey, JSON.stringify(cages));
  }

  // Deletes a cage. Remaining codes are not renumbered to avoid confusing users.
  deleteCage(id: number) {
    const cages = this.getCages().filter(c => c.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(cages));
  }

  // Computes the next available sequential, zero-padded display code.
  private getNextCode(cages: Cage[]): string {
    let maxNum = 0;
    for (const c of cages) {
      if (c.code) {
        const n = parseInt(c.code, 10);
        if (!isNaN(n)) maxNum = Math.max(maxNum, n);
      }
    }
    return this.formatCode(maxNum + 1);
  }

  // Formats an integer as a three-digit zero-padded string (e.g., 7 → "007").
  private formatCode(n: number): string {
    return n.toString().padStart(3, '0');
  }
}


