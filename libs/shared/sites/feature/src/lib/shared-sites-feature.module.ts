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
import { SharedCanDeactivateGuard } from '@hcworkspace/shared/ui';

export const sharedSitesFeatureRoutes: Route[] = [
  {
    path: '',
    component: SitesComponent,
    pathMatch: 'full',
    resolve: [SitesResolverService],
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_Sites', redirectTo: 'estimates' } }
  },
  {
    path: 'details',
    component: SiteDetailsComponent,
    pathMatch: 'full',
    resolve: [SitesResolverService],
    canActivate: [FeatureFlagGuard],
    canDeactivate: [SharedCanDeactivateGuard],
    data: { featureFlagGuard: { name: 'TruEst_Sites', redirectTo: 'estimates' } }
  }
];

@NgModule({
  imports: [CommonModule, SharedSitesUiModule, TranslocoModule, UiCommonModule, DxDataGridModule],
  declarations: [SitesComponent],
  providers: [SitesFacade, SitesResolverService]
})
export class SharedSitesFeatureModule {}
