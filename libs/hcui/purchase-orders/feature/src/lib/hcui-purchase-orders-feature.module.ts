import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { PurchaseOrdersComponent } from './purchase-orders/purchase-orders.component';
import { PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { PurchaseOrdersResolverService } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule } from 'devextreme-angular';

export const purchaseOrdersRoutes: Route[] = [
  {
    path: '',
    component: PurchaseOrdersComponent,
    pathMatch: 'full',
    resolve: [PurchaseOrdersResolverService],
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } },
  },
];

@NgModule({
  imports: [CommonModule, TranslocoModule, UiCommonModule, DxDataGridModule],
  declarations: [PurchaseOrdersComponent],
  providers: [PurchaseOrdersFacade, PurchaseOrdersResolverService],
})
export class HcuiPurchaseOrdersFeatureModule {}
