import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { DashboardComponent } from './containers/dashboard/dashboard.component';
import { SummaryComponent } from './components/summary/summary.component';
import { DxDataGridModule } from 'devextreme-angular';

export const dashboardRoutes: Route[] = [
  {path: '', component: DashboardComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [CommonModule, DxDataGridModule],
  declarations: [DashboardComponent, SummaryComponent]
})
export class TwineDashboardModule {}
