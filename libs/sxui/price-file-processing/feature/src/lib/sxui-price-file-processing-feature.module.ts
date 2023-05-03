import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceFileProcessingListGridComponent } from './components/price-file-processing-list-grid/price-file-processing-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { DxButtonModule, DxDropDownBoxModule, DxDataGridModule, DxTooltipModule, DxPopoverModule } from 'devextreme-angular';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { PriceFileProcessingHeaderCustomCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-header-custom-cell-template';
import { PriceFileProcessingCustomCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-custom-cell-template.component';
import { PriceFileProcessingDateCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-date-cell-template.component';
import { PriceFileProcessingStatusCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-status-cell-template.component';
import { PriceFileProcessingActionsCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-actions-cell-template.component';
import { ProcessedItemsTemplateComponent } from './components/price-file-processing-list-grid/templates/processed-items-cell-template.component';

export const priceFileProcessingFeatureRoute: Route[] = [
  {
    path: '',
    component: PriceFileProcessingListGridComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(priceFileProcessingFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
    DxDropDownBoxModule,
    DxButtonModule,
    DxDataGridModule,
    SharedUserInterfaceMepChipsModule,
    DxTooltipModule,
    DxPopoverModule
  ],
  declarations: [
    PriceFileProcessingListGridComponent,
    PriceFileProcessingCustomCellTemplateComponent,
    PriceFileProcessingHeaderCustomCellTemplateComponent,
    PriceFileProcessingDateCellTemplateComponent,
    PriceFileProcessingStatusCellTemplateComponent,
    PriceFileProcessingActionsCellTemplateComponent,
    ProcessedItemsTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SxuiPriceFileProcessingFeatureModule {}
