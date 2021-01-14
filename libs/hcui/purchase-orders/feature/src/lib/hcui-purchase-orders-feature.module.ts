import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { PurchaseOrdersComponent } from './purchase-orders/purchase-orders.component';

export const purchaseOrdersRoutes: Route[] = [
  {
    path: '',
    component: PurchaseOrdersComponent,
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } }
  }
];

@NgModule({
  imports: [CommonModule],
  declarations: [PurchaseOrdersComponent]
})
export class HcuiPurchaseOrdersFeatureModule {}
