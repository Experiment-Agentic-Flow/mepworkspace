import { HcuiDirectCostsUiModule } from '@hcworkspace/hcui/direct-costs/ui';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import {
  DirectCostsConfig,
  DirectCostsFacade,
  DirectCostsResolverService,
} from '@hcworkspace/hcui/direct-costs/data-access';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { DirectCostsPanelComponent } from './direct-costs-panel/direct-costs-panel.component';
import { DirectCostsComponent } from './direct-costs/direct-costs.component';
import { DirectCostsGridComponent } from './direct-costs-grid/direct-costs-grid.component';

export const directCostsRoutes: Route[] = [
  {
    path: '',
    component: DirectCostsComponent,
    pathMatch: 'full',
    resolve: [DirectCostsResolverService],
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: 'estimates' } },
  },
];
@NgModule({
  imports: [CommonModule, TranslocoModule, HcuiSharedUiModule,HcuiDirectCostsUiModule ],
  declarations: [DirectCostsComponent, DirectCostsPanelComponent, DirectCostsGridComponent],
  providers: [DirectCostsFacade, DirectCostsResolverService],
})
export class HcuiDirectCostsFeatureModule {
  static forRoot(config: DirectCostsConfig): ModuleWithProviders<HcuiDirectCostsFeatureModule> {
    return {
      ngModule: HcuiDirectCostsFeatureModule,
      providers: [{ provide: DirectCostsConfig, useValue: config }],
    };
  }
}
