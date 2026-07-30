import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AssetIQPortalRoutes } from '../settings/asset-iq-portal-routes';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { canActivateWithValidAuthentication } from '../guards/with-valid-authentication.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: AssetIQPortalRoutes.Home,
    pathMatch: 'full',
  },
  {
    path: AssetIQPortalRoutes.Login,
    loadChildren: () =>
      import('@hcworkspace/asset-iq-portal/login/feature').then((m) => m.AssetIqPortalLoginFeatureModule),
    data: { hideLayoutElements: true },
  },
  {
    path: AssetIQPortalRoutes.Transition,
    loadChildren: () =>
      import('@hcworkspace/asset-iq-portal/transition/feature').then((m) => m.AssetIqPortalTransitionFeatureModule),
    data: { hideLayoutElements: true },
  },
  {
    path: AssetIQPortalRoutes.Home,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/asset-iq-portal/home/feature').then((m) => m.AssetIqPortalHomeFeatureModule),
  },
  {
    path: AssetIQPortalRoutes.DocumentParsing,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/asset-iq-portal/document-parsing/feature').then(
        (m) => m.AssetIqPortalDocumentParsingFeatureModule
      ),
  },
  {
    path: AssetIQPortalRoutes.CatalogShare,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/asset-iq-portal/catalog-share/feature').then(
        (m) => m.AssetIqPortalCatalogShareFeatureModule
      ),
  },
  {
    path: 'externalRedirect',
    component: RedirectComponent,
  },
  {
    path: '**',
    redirectTo: AssetIQPortalRoutes.Home,
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
