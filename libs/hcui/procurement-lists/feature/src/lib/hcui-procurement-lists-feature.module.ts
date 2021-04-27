import { ProcurementListGridComponent } from './procurement-list-grid/procurement-list-grid.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { ProcurementListRaiseOrderComponent } from '@hcworkspace/hcui/procurement-lists/ui';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProcurementListsPanelComponent } from './procurement-lists-panel/procurement-lists-panel.component';

import { TranslocoModule } from '@ngneat/transloco';
import { ProcurementListComponent } from './procurement-list/procurement-list.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxTemplateModule, DxPopupModule, DxCheckBoxModule } from 'devextreme-angular';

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
  imports: [
    CommonModule,
    TranslocoModule,
    HcuiSharedUiModule,
    DxTemplateModule,
    DxPopupModule,
    DxCheckBoxModule,
    NgSelectModule,
  ],
  declarations: [
    ProcurementListsPanelComponent,
    ProcurementListComponent,
    ProcurementListGridComponent,
    ProcurementListRaiseOrderComponent,
  ],
  providers: [ProcurementListsFacade],
})
export class HcuiProcurementListsFeatureModule {}
