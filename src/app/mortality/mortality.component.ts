import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { Cage, CageService } from '../services/cage.service';
import { StockingService } from '../services/stocking.service';
import { MortalityService } from '../services/mortality.service';

@Component({
  selector: 'app-mortality',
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
  templateUrl: './mortality.component.html',
  styleUrls: ['./mortality.component.css']
})
export class MortalityComponent {
  // Form that stores the currently selected date
  dateForm: FormGroup;
  // Formatted date key (yyyy-MM-dd) derived from the selected date
  selectedDateKey = signal<string>('');
  // All cages shown as candidates in the table
  candidates: Cage[] = [];
  // In-memory map of cageId -> mortality count for quick table rendering
  mortalityByCageId = new Map<number, number>();

  // Columns for the Material table
  displayedColumns = ['cage', 'count'];

  constructor(
    private fb: FormBuilder,
    private stockingService: StockingService,
    private mortalityService: MortalityService,
    private cageService: CageService
  ) {
    // Initialize form with today's date
    this.dateForm = this.fb.group({
      date: [new Date(), Validators.required]
    });

    // When the date changes, compute the key and refresh the table data
    this.dateForm.get('date')!.valueChanges.subscribe((val: Date | null) => {
      const date = val ?? new Date();
      const key = this.stockingService.formatDate(date);
      this.selectedDateKey.set(key);
      this.refresh(key);
    });

    // Initial load on component creation
    const key = this.stockingService.formatDate(this.dateForm.value.date);
    this.selectedDateKey.set(key);
    this.refresh(key);
  }

  // Loads candidate cages and pre-fills mortality values for the provided date key
  private refresh(key: string) {
    // Currently shows all cages to make bulk input fast.
    // Easy to filter later by inventory logic (e.g., cages that contain fish on the date).
    this.candidates = this.cageService.getCages();
    const entries = this.mortalityService.getByDate(key)?.entries ?? [];
    this.mortalityByCageId = new Map(entries.map(e => [e.cageId, e.count]));
  }

  // Save mortality for a cage on the selected date; remove the entry if it becomes 0
  onCountChange(cageId: number, value: string) {
    // Accept inputs like "1.234" or "1,234" and coerce to a non-negative integer
    const num = Number(value.replace(/\./g, '').replace(/,/g, '.'));
    const safe = Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0;
    this.mortalityService.upsertEntry(this.selectedDateKey(), cageId, safe);
    this.mortalityByCageId.set(cageId, safe);
  }
}


