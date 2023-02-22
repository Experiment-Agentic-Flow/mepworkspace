import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceRequestListGridComponent } from './components/price-request-list-grid/price-request-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DistributorPriceAltCellTemplateComponent } from './components/price-request-list-grid/templates/distributor-price-alt-cell-template.component';
import { DistributorPriceItemCellTemplateComponent } from './components/price-request-list-grid/templates/distributor-price-item-cell-template.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

export const JobAnalysisFeatureRoute: Route[] = [
  {
    path: '',
    component: PriceRequestListGridComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(JobAnalysisFeatureRoute),
    SharedUserInterfaceMepGridModule
  ],
  declarations:[
    PriceRequestListGridComponent,
    DistributorPriceItemCellTemplateComponent,
    DistributorPriceAltCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})

export class SxuiJobAnalysisFeatureModule {}
