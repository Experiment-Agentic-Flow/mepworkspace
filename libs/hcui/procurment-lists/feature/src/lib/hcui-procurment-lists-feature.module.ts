import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ProcurmentListsFacade } from '@hcworkspace/hcui/procurment-lists/data-access';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProcurmentListsComponent } from './procurment-lists/procurment-lists.component';
import { ProcurmentListsPanelComponent } from './procurment-lists-panel/procurment-lists-panel.component';
import { TranslocoModule } from '@ngneat/transloco';

export const procurmentListsRoutes: Route[] = [
  {
    path: '',
    component: ProcurmentListsComponent,
    pathMatch: 'full',
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } },
  },
];

@NgModule({
  imports: [CommonModule, TranslocoModule, HcuiSharedUiModule],
  declarations: [ProcurmentListsComponent, ProcurmentListsPanelComponent],
  providers: [ProcurmentListsFacade],
})
export class HcuiProcurmentListsFeatureModule {}
