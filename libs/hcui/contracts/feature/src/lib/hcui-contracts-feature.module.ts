import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContractsOverviewComponent } from './containers/contracts-overview/contracts-overview.component';
import { Route } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';

export const contractsRoutes: Route[] = [
  {
    path: '',
    component: ContractsOverviewComponent
  }
];

@NgModule({
  imports: [CommonModule, TranslocoModule, UiCommonModule],
  declarations: [ContractsOverviewComponent]
})
export class HcuiContractsFeatureModule {}
