import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';

const routes: Routes = [
  { 
    path: AdminAssistPortalRoutes.login, 
    loadChildren: () => import('@hcworkspace/admin-assist-portal/login/feature').then(m => m.AdminAssistPortalLoginFeatureModule) 
  },
  { 
    path: AdminAssistPortalRoutes.home, 
    loadChildren: () => import('@hcworkspace/admin-assist-portal/home/feature').then(m => m.AdminAssistPortalHomeFeatureModule) 
  },
  { path: '', redirectTo: AdminAssistPortalRoutes.login, pathMatch: 'full' },
  { path: '**', redirectTo: AdminAssistPortalRoutes.login },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule { }