import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceRequestListGridComponent } from './components/price-request-list-grid/price-request-list-grid.component';
import { Route, RouterModule } from '@angular/router';

export const JobAnalysisFeatureRoute: Route[] = [
  {
    path: '',
    component: PriceRequestListGridComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(JobAnalysisFeatureRoute)
  ],
  declarations:[PriceRequestListGridComponent]
})

export class SxuiJobAnalysisFeatureModule {}
