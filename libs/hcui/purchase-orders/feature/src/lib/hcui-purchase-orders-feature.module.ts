import { TranslocoModule } from '@ngneat/transloco';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { PurchaseOrdersPanelComponent } from './purchase-orders-panel/purchase-orders-panel.component';
import { PurchaseOrdersDetailsComponent } from './purchase-orders-details/purchase-orders-details.component';
import { PurchaseOrdersOverviewComponent } from './purchase-orders-overview/purchase-orders-overview.component';

export const purchaseOrdersRoutes: Route[] = [
  {
    path: '',
    component: PurchaseOrdersOverviewComponent,
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } }
  }
];

@NgModule({
  imports: [CommonModule, TranslocoModule, UiCommonModule],
  declarations: [PurchaseOrdersPanelComponent, PurchaseOrdersDetailsComponent, PurchaseOrdersOverviewComponent],
})
export class HcuiPurchaseOrdersFeatureModule {}
