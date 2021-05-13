import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContractsOverviewComponent } from './containers/contracts-overview/contracts-overview.component';
import { Route } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ContractsFacade, ContractsResolverService } from '@hcworkspace/hcui/contracts/data-access';
import { DxDataGridModule } from 'devextreme-angular';
import { ContractsListComponent } from './components/contracts-list/contracts-list.component';
import { HcuiContractsUiModule } from '@hcworkspace/hcui/contracts/ui';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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
    TranslocoLocaleModule,
    HcuiSharedUiModule, 
    DxDataGridModule,
    HcuiContractsUiModule
  ],
  declarations: [ContractsOverviewComponent, ContractsListComponent ],
})
export class HcuiContractsFeatureModule { }
