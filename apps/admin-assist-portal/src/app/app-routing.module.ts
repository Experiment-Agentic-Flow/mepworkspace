import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { canActivateWithValidAuthentication } from '../guards/with-valid-authentication.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: AdminAssistPortalRoutes.Home,
    pathMatch: 'full',
  },
  {
    path: AdminAssistPortalRoutes.Login,
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/login/feature').then((m) => m.AdminAssistPortalLoginFeatureModule),
    data: { hideLayoutElements: true },
  },
  {
    path: AdminAssistPortalRoutes.Transition,
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/transition/feature').then(
        (m) => m.AdminAssistPortalTransitionFeatureModule
      ),
    data: { hideLayoutElements: true },
  },
  {
    path: AdminAssistPortalRoutes.Home,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/home/feature').then((m) => m.AdminAssistPortalHomeFeatureModule),
  },
  {
    path: AdminAssistPortalRoutes.BranchSearch,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/branch-search/feature').then(
        (m) => m.AdminAssistPortalBranchSearchFeatureModule
      ),
  },
  {
    path: AdminAssistPortalRoutes.BranchConfig,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/branch-config/feature').then(
        (m) => m.AdminAssistPortalBranchConfigFeatureModule
      ),
  },
  {
    path: AdminAssistPortalRoutes.DistributorIntegrations,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/distributor-integrations/feature').then(
        (m) => m.AdminAssistPortalDistributorIntegrationsFeatureModule
      ),
  },
  {
    path: AdminAssistPortalRoutes.IntegratedDistributors,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/admin-assist-portal/integrated-distributors/feature').then(
        (m) => m.AdminAssistPortalIntegratedDistributorsFeatureModule
      ),
  },
  {
    path: 'externalRedirect',
    component: RedirectComponent,
  },
  {
    path: '**',
    redirectTo: AdminAssistPortalRoutes.Home,
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
