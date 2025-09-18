import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { Cage, CageService } from '../services/cage.service';
import { StockingService, StockingRecord } from '../services/stocking.service';
import { MortalityService, MortalityRecord } from '../services/mortality.service';

interface BalanceRow {
  cage: Cage;
  stocked: number;
  mortality: number;
  balance: number;
}

@Component({
  selector: 'app-daily-balance',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './daily-balance.component.html',
  styleUrls: ['./daily-balance.component.css']
})
export class DailyBalanceComponent {
  // Form that stores the currently selected date
  dateForm: FormGroup;
  // Formatted date key (yyyy-MM-dd) derived from the selected date
  selectedDateKey = signal<string>('');
  // Table rows for the daily balance view
  rows: BalanceRow[] = [];
  // Columns for the Material table
  displayedColumns = ['cage', 'stocked', 'mortality', 'balance'];

  constructor(
    private fb: FormBuilder,
    private cageService: CageService,
    private stockingService: StockingService,
    private mortalityService: MortalityService
  ) {
    this.dateForm = this.fb.group({
      date: [new Date(), Validators.required]
    });

    // When the date changes, recompute the daily balance
    this.dateForm.get('date')!.valueChanges.subscribe((val: Date | null) => {
      const date = val ?? new Date();
      const key = this.stockingService.formatDate(date);
      this.selectedDateKey.set(key);
      this.compute(key);
    });

    const key = this.stockingService.formatDate(this.dateForm.value.date);
    this.selectedDateKey.set(key);
    this.compute(key);
  }

  // Computes, for each cage, the stocked count, mortality, and non-negative balance
  private compute(key: string) {
    const cages = this.cageService.getCages();
    const stockRec = this.stockingService.getByDate(key);
    const mortRec = this.mortalityService.getByDate(key);
    const stockedById = new Map<number, number>((stockRec?.entries ?? []).map(e => [e.cageId, e.fishNo]));
    const mortById = new Map<number, number>((mortRec?.entries ?? []).map(e => [e.cageId, e.count]));

    this.rows = cages.map(cage => {
      const stocked = stockedById.get(cage.id) ?? 0;
      const mortality = mortById.get(cage.id) ?? 0;
      const balance = Math.max(0, stocked - mortality);
      return { cage, stocked, mortality, balance };
    });
  }
}


