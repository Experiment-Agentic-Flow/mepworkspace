import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedSitesUiModule, SiteDetailsComponent } from '@hcworkspace/shared/sites/ui';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';

export const sharedSitesFeatureRoutes: Route[] = [
  {
    path: 'details',
    component: SiteDetailsComponent,
    pathMatch: 'full',
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_Sites', redirectTo: 'estimates' } }
  }
];


@NgModule({
  imports: [
    CommonModule,
    SharedSitesUiModule
  ]
})
export class SharedSitesFeatureModule {}
