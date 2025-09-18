import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { Cage, CageService } from '../services/cage.service';
import { StockingService, StockingEntry } from '../services/stocking.service';

@Component({
  selector: 'app-fish-stocking',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './fish-stocking.component.html',
  styleUrls: ['./fish-stocking.component.css']
})
export class FishStockingComponent {
  // Form that stores the currently selected date
  dateForm: FormGroup;
  // Formatted date key (yyyy-MM-dd) derived from the selected date
  selectedDateKey = signal<string>('');

  // Cages without a stocking entry for the selected date
  emptyCages: Cage[] = [];
  // Existing stocking entries for the selected date
  existingEntries: StockingEntry[] = [];

  // Columns for the Material table
  displayedColumns = ['cage', 'fishNo'];

  // Lookup to render human-friendly names by id
  idToName = new Map<number, string>();

  constructor(private fb: FormBuilder, private stockingService: StockingService, private cageService: CageService) {
    this.dateForm = this.fb.group({
      date: [new Date(), Validators.required]
    });

    // When the date changes, refresh the lists for that day
    this.dateForm.get('date')!.valueChanges.subscribe((val: Date | null) => {
      const date = val ?? new Date();
      const key = this.stockingService.formatDate(date);
      this.selectedDateKey.set(key);
      this.refreshForDate(key);
    });

    // Initial load on component creation
    const key = this.stockingService.formatDate(this.dateForm.value.date);
    this.selectedDateKey.set(key);
    this.refreshForDate(key);
  }

  // Refreshes empty cages and existing entries for the provided date key
  private refreshForDate(key: string) {
    this.emptyCages = this.stockingService.getEmptyCagesForDate(key);
    this.existingEntries = this.stockingService.getByDate(key)?.entries ?? [];
    const cages = this.cageService.getCages();
    this.idToName = new Map(cages.map(c => [c.id, c.name]));
  }

  // Save stocking for a cage on the selected date; remove the entry if it becomes 0
  onFishNoChange(cageId: number, value: string) {
    // Accept inputs like "1.234" or "1,234" and coerce to a non-negative integer
    const fishNo = Number(value.replace(/\./g, '').replace(/,/g, '.'));
    const safeNum = Number.isFinite(fishNo) ? Math.max(0, Math.floor(fishNo)) : 0;
    this.stockingService.upsertEntry(this.selectedDateKey(), cageId, safeNum);
    this.refreshForDate(this.selectedDateKey());
  }
}


