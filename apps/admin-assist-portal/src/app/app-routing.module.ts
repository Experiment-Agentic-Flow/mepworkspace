import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';

const routes: Routes = [
  { 
    path: '', 
    loadChildren: () => import('@hcworkspace/admin-assist-portal/login/feature').then(m => m.AdminAssistPortalLoginFeatureModule) 
  },
  { 
    path: AdminAssistPortalRoutes.home, 
    loadChildren: () => import('@hcworkspace/admin-assist-portal/home/feature').then(m => m.AdminAssistPortalHomeFeatureModule) 
  },
  {
    path: 'externalRedirect',
    component: RedirectComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule { }