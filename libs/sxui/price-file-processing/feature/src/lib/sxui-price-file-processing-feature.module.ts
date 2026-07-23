import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceFileProcessingListGridComponent } from './components/price-file-processing-list-grid/price-file-processing-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import {
  DxButtonModule,
  DxDropDownBoxModule,
  DxDataGridModule,
  DxTooltipModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxProgressBarModule,
  DxPopoverModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { PriceFileProcessingHeaderCustomCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-header-custom-cell-template';
import { PriceFileProcessingCustomCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-custom-cell-template.component';
import { PriceFileProcessingDateCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-date-cell-template.component';
import { PriceFileProcessingStatusCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-status-cell-template.component';
import { PriceFileProcessingActionsCellTemplateComponent } from './components/price-file-processing-list-grid/templates/price-file-processing-actions-cell-template.component';
import { ProcessedItemsTemplateComponent } from './components/price-file-processing-list-grid/templates/processed-items-cell-template.component';
import { SxuiUtilsCommonModule } from '@hcworkspace/sxui/utils-common';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { FormsModule } from '@angular/forms';
import { PriceFileUploadComponent } from './components/price-file-upload/price-file-upload.component';
import { SharedUserInterfaceMepAppliedResultFilterModule } from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceFileProcessingComponent } from './containers/price-file-processing.component';
import { SxuiManageContractorsDataAccessModule } from '@hcworkspace/sxui/manage-contractors/data-access';

export const priceFileProcessingFeatureRoute: Route[] = [
  {
    path: '',
    component: PriceFileProcessingComponent,
  },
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
    DxPopoverModule,
    DxPopupModule,
    DxSelectBoxModule,
    DxProgressBarModule,
    SxuiUtilsCommonModule,
    SharedUserInterfaceToggleButtonModule,
    FormsModule,
    SharedUserInterfaceMepAppliedResultFilterModule,
    SharedUserInterfaceMepGridModule,
    SxuiManageContractorsDataAccessModule,
  ],
  declarations: [
    PriceFileProcessingCustomCellTemplateComponent,
    PriceFileProcessingHeaderCustomCellTemplateComponent,
    PriceFileProcessingDateCellTemplateComponent,
    PriceFileProcessingStatusCellTemplateComponent,
    PriceFileProcessingActionsCellTemplateComponent,
    ProcessedItemsTemplateComponent,
    PriceFileUploadComponent,
    PriceFileProcessingComponent,
    PriceFileProcessingListGridComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SxuiPriceFileProcessingFeatureModule {}
