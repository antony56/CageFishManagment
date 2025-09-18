import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MortalityService, MortalityRecord } from '../services/mortality.service';
import { CageService } from '../services/cage.service';

type ReportMode = 'byCage' | 'byMonth';

interface Row {
  label: string;
  total: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatSelectModule, MatFormFieldModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent {
  // Current report mode
  mode = signal<ReportMode>('byCage');

  // Cached data source from service
  private allRecords = signal<MortalityRecord[]>([]);

  displayedColumns = ['label', 'total'];

  constructor(
    private mortalityService: MortalityService,
    private cageService: CageService
  ) {
    // Load all mortality records once when component is created
    this.allRecords.set(this.mortalityService.getAllPublic());
  }

  // Aggregated rows according to current mode
  rows = computed<Row[]>(() => {
    const records = this.allRecords();
    if (!records || records.length === 0) return [];

    if (this.mode() === 'byCage') {
      // Sum mortalities per cage id
      const totalsByCageId = new Map<number, number>();
      for (const rec of records) {
        for (const e of rec.entries) {
          totalsByCageId.set(e.cageId, (totalsByCageId.get(e.cageId) ?? 0) + e.count);
        }
      }
      const cages = this.cageService.getCages();
      const labelById = new Map(cages.map(c => [c.id, c.name] as const));
      return Array.from(totalsByCageId.entries())
        .map(([cageId, total]) => ({ label: labelById.get(cageId) ?? 'Unknown cage', total }))
        .sort((a, b) => a.label.localeCompare(b.label));
    }

    // byMonth: group by yyyy-MM
    const totalsByMonth = new Map<string, number>();
    for (const rec of records) {
      const monthKey = rec.date.slice(0, 7); // yyyy-MM
      const totalForDay = rec.entries.reduce((sum, e) => sum + e.count, 0);
      totalsByMonth.set(monthKey, (totalsByMonth.get(monthKey) ?? 0) + totalForDay);
    }
    return Array.from(totalsByMonth.entries())
      .map(([label, total]) => ({ label, total }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  // Switch report mode
  setMode(mode: ReportMode) {
    this.mode.set(mode);
  }
}


