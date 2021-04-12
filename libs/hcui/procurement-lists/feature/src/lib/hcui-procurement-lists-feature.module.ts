import { ProcurementListGridComponent } from './procurement-list-grid/procurement-list-grid.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProcurementListsComponent } from './procurement-lists/procurement-lists.component';
import { ProcurementListsPanelComponent } from './procurement-lists-panel/procurement-lists-panel.component';
import { TranslocoModule } from '@ngneat/transloco';
import { ProcurementListComponent } from './procurement-list/procurement-list.component';
import { ShareModule } from '@hcworkspace/share';

export const procurementListsRoutes: Route[] = [
  {
    path: '',
    component: ProcurementListsComponent,
    pathMatch: 'full',
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_PurchaseOrders', redirectTo: 'estimates' } },
  },
];

export const procurementListRoutes: Route[] = [
  {
    path: '',
    component: ProcurementListComponent,
    pathMatch: 'full',
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: 'estimates' } },
  },
];

@NgModule({
  imports: [CommonModule, TranslocoModule, HcuiSharedUiModule, ShareModule],
  declarations: [
    ProcurementListsComponent,
    ProcurementListsPanelComponent,
    ProcurementListComponent,
    ProcurementListGridComponent,
  ],
  providers: [ProcurementListsFacade],
})
export class HcuiProcurementListsFeatureModule {}
