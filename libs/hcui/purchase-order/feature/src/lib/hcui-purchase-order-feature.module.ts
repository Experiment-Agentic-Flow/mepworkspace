import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { PurchaseOrderComponent } from './purchase-order/purchase-order.component';


export const purchaseOrderRoutes: Route[] = [
  {
    path: '',
    component: PurchaseOrderComponent,
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } }
  }
];

@NgModule({
  imports: [CommonModule],
  declarations: [PurchaseOrderComponent]
})
export class HcuiPurchaseOrderFeatureModule {}
