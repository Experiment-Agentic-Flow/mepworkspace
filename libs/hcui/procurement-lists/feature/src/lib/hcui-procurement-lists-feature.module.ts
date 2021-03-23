import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProcurementListsComponent } from './procurement-lists/procurement-lists.component';
import { ProcurementListsPanelComponent } from './procurement-lists-panel/procurement-lists-panel.component';
import { TranslocoModule } from '@ngneat/transloco';

export const procurementListsRoutes: Route[] = [
  {
    path: '',
    component: ProcurementListsComponent,
    pathMatch: 'full',
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } },
  },
];

@NgModule({
  imports: [CommonModule, TranslocoModule, HcuiSharedUiModule],
  declarations: [ProcurementListsComponent, ProcurementListsPanelComponent],
  providers: [ProcurementListsFacade],
})
export class HcuiProcurementListsFeatureModule {}
