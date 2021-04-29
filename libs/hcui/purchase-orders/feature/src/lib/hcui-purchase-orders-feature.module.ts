import { TranslocoModule } from '@ngneat/transloco';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { PurchaseOrdersPanelComponent } from './purchase-orders-panel/purchase-orders-panel.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { DxTextBoxModule } from 'devextreme-angular';
import { PurchaseOrdersComponent } from './purchase-orders/purchase-orders.component';
import { PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { PurchaseOrdersResolverService } from '@hcworkspace/hcui/purchase-orders/data-access';
import { DxDataGridModule } from 'devextreme-angular';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ConfirmationDialog, SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedSitesUiModule } from '@hcworkspace/shared/sites/ui';
import { HcuiPurchaseOrdersUiModule } from '@hcworkspace/hcui/purchase-orders/ui';
import { PurchaseOrderDetailsComponent } from './purchase-order-details/purchase-order-details.component'

export const purchaseOrdersRoutes: Route[] = [
  {
    path: '',
    component: PurchaseOrdersComponent,
    pathMatch: 'full',
    resolve: [PurchaseOrdersResolverService],
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: 'estimates' } },
  },
  {
    path: 'details',
    component: PurchaseOrderDetailsComponent,
    pathMatch: 'full',
    resolve: [PurchaseOrdersResolverService],
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: 'estimates' } },
  },
];

@NgModule({
  imports: [
    SharedUiModule,
    CommonModule,
    TranslocoModule,
    UiCommonModule,
    DxDataGridModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgOptionHighlightModule,
    DxTextBoxModule,
    HcuiSharedUiModule,
    HcuiPurchaseOrdersUiModule,
    SharedSitesUiModule
  ],
  declarations: [PurchaseOrdersPanelComponent, PurchaseOrdersComponent, PurchaseOrderDetailsComponent],
  providers: [PurchaseOrdersFacade, PurchaseOrdersResolverService, ConfirmationDialog],
})
export class HcuiPurchaseOrdersFeatureModule {}
