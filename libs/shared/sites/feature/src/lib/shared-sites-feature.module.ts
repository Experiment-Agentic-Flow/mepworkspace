import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedSitesUiModule, SiteDetailsComponent } from '@hcworkspace/shared/sites/ui';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { SitesComponent } from './sites/sites.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule } from 'devextreme-angular';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { SitesResolverService } from '@hcworkspace/shared/sites/data-access';
import { SharedCanDeactivateGuard, SharedUiModule } from '@hcworkspace/shared/ui';
import { SitesPanelComponent } from './sites-panel/sites-panel.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

export const sharedSitesFeatureRoutes: Route[] = [
  {
    path: '',
    component: SitesComponent,
    pathMatch: 'full',
    resolve: [SitesResolverService],
    canActivate: [FeatureFlagGuard],
    canDeactivate: [SharedCanDeactivateGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: 'estimates' } }
  },
  {
    path: 'details',
    component: SiteDetailsComponent,
    pathMatch: 'full',
    resolve: [SitesResolverService],
    canActivate: [FeatureFlagGuard],
    canDeactivate: [SharedCanDeactivateGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: 'estimates' } }
  }
];

@NgModule({
  imports: [
    CommonModule,
    SharedSitesUiModule,
    TranslocoModule,
    UiCommonModule,
    DxDataGridModule,
    HcuiSharedUiModule,
    SharedUiModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [SitesComponent, SitesPanelComponent],
  providers: [SitesFacade, SitesResolverService],
})
export class SharedSitesFeatureModule {}
