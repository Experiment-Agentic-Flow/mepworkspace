import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceRequestListGridComponent } from './components/price-request-list-grid/price-request-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DistributorPriceAltCellTemplateComponent } from './components/price-request-list-grid/templates/distributor-price-alt-cell-template.component';
import { DistributorPriceItemCellTemplateComponent } from './components/price-request-list-grid/templates/distributor-price-item-cell-template.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxButtonModule, DxDataGridModule } from 'devextreme-angular';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';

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
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepGridModule,
    DxButtonModule,
    SharedUserInterfaceMepChipsModule,
    DxDataGridModule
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
