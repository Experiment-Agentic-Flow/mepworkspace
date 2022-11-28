import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedSitesUiModule } from '@hcworkspace/shared-platform-mep-sites-ui';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import { SitesComponent } from './sites/sites.component';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { DxDataGridModule } from 'devextreme-angular';
import { SitesFacade } from '@hcworkspace/shared-platform-mep-sites-data-access';
import { SitesResolverService } from '@hcworkspace/shared-platform-mep-sites-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SitesPanelComponent } from './sites-panel/sites-panel.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

export const sharedSitesFeatureRoutes: Route[] = [
  {
    path: '',
    component: SitesComponent,
    pathMatch: 'full',
    resolve: [SitesResolverService],
    canActivate: [FeatureFlagGuard],
    canDeactivate: [CanDeactivateGuard],
    data: { featureFlagGuard: { names: ['TruEst_ContractManagement'], redirectTo: '', useDefaultRedirect: true } },
  },
];

@NgModule({
  imports: [
    CommonModule,
    SharedSitesUiModule,
    TranslocoModule,
    SharedLegacyUiCommonModule,
    DxDataGridModule,
    HcuiSharedLegacyUiModule,
    SharedLegacyUiModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule,
  ],
  declarations: [SitesComponent, SitesPanelComponent],
  providers: [SitesFacade, SitesResolverService],
})
export class SharedSitesFeatureModule {}
