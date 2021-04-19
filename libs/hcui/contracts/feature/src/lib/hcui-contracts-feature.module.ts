import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContractsOverviewComponent } from './containers/contracts-overview/contracts-overview.component';
import { Route } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ContractsFacade, ContractsResolverService } from '@hcworkspace/hcui/contracts/data-access';
import { DxDataGridModule } from 'devextreme-angular';
import { ContractsListComponent } from './components/contracts-list/contracts-list.component';

export const contractsRoutes: Route[] = [
  {
    path: '',
    component: ContractsOverviewComponent,
    resolve: [ContractsResolverService]
  }
];

@NgModule({
  imports: [
    CommonModule, 
    TranslocoModule, 
    UiCommonModule, 
    HcuiSharedUiModule, 
    DxDataGridModule
  ],
  providers: [ContractsFacade, ContractsResolverService],
  declarations: [ContractsOverviewComponent, ContractsListComponent ],
  exports: [ContractsListComponent]
})
export class HcuiContractsFeatureModule { }
