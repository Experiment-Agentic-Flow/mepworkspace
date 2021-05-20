import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContractsOverviewComponent } from './containers/contracts-overview/contracts-overview.component';
import { Route } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ContractsResolverService } from '@hcworkspace/hcui/contracts/data-access';
import { DxDataGridModule } from 'devextreme-angular';
import { ContractsListComponent } from './components/contracts-list/contracts-list.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContractPanelComponent } from './components/contract-panel/contract-panel.component';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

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
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    HcuiSharedUiModule,
    NgSelectModule,
    DxDataGridModule,
  ],
  declarations: [ContractsOverviewComponent, ContractsListComponent, ContractPanelComponent],
  exports: [ContractPanelComponent],
})
export class HcuiContractsFeatureModule { }
