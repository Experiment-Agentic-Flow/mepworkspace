import { NgModule } from '@angular/core';
import { Routes, RouterModule, ExtraOptions } from '@angular/router';
import { AssetIQPortalRoutes } from '../settings/asset-iq-portal-routes';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { canActivateWithValidAuthentication } from '../guards/with-valid-authentication.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: AssetIQPortalRoutes.Home,
    pathMatch: 'full'
  },
  {
    path: AssetIQPortalRoutes.Home,
    //canActivate: [canActivateWithValidAuthentication],
    loadChildren: () => import('@hcworkspace/asset-iq-portal/home/feature').then(m => m.AssetIqPortalHomeFeatureModule)
  },
  {
    path: 'externalRedirect',
    component: RedirectComponent
  },
  {
    path: '**',
    redirectTo: AssetIQPortalRoutes.Home
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule { }