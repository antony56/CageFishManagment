import { Routes } from '@angular/router';
import { CageListComponent } from './cages/cage-list/cage-list.component';
import { FishStockingComponent } from './stocking/fish-stocking.component';
import { MortalityComponent } from './mortality/mortality.component';
import { DailyBalanceComponent } from './balance/daily-balance.component';
import { ReportsComponent } from './reports/reports.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'cages' },
  { path: 'cages', component: CageListComponent },
  { path: 'stocking', component: FishStockingComponent },
  { path: 'mortality', component: MortalityComponent },
  { path: 'balance', component: DailyBalanceComponent },
  { path: 'reports', component: ReportsComponent }
];
