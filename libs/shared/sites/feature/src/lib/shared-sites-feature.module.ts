import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedSitesUiModule } from '@hcworkspace/shared/sites/ui';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/shared-legacy-utils-common';
import { SitesComponent } from './sites/sites.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/shared-legacy-ui-common';
import { DxDataGridModule } from 'devextreme-angular';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { SitesResolverService } from '@hcworkspace/shared/sites/data-access';
import { SharedCanDeactivateGuard, SharedUiModule } from '@hcworkspace/shared-legacy-ui';
import { SitesPanelComponent } from './sites-panel/sites-panel.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

export const sharedSitesFeatureRoutes: Route[] = [
  {
    path: '',
    component: SitesComponent,
    pathMatch: 'full',
    resolve: [SitesResolverService],
    canActivate: [FeatureFlagGuard],
    canDeactivate: [SharedCanDeactivateGuard],
    data: { featureFlagGuard: { name: 'TruEst_ContractManagement', redirectTo: '', useDefaultRedirect: true } },
  },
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
    SharedUserInterfaceMepSliderPanelModule,
  ],
  declarations: [SitesComponent, SitesPanelComponent],
  providers: [SitesFacade, SitesResolverService],
})
export class SharedSitesFeatureModule {}
