import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceRequestListGridComponent } from './components/price-request-list-grid/price-request-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';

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
  declarations:[PriceRequestListGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})

export class SxuiJobAnalysisFeatureModule {}
