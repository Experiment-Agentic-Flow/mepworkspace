import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { canActivateWithValidAuthentication } from '../guards/with-valid-authentication.guard';
import { LoginComponent } from 'libs/admin-assist-portal/login/feature/src/lib/components/login/login.component';
import { TransitionComponent } from 'libs/admin-assist-portal/login/feature/src/lib/components/transition/transition.component';

const routes: Routes = [
  { 
    path: '', 
    redirectTo: AdminAssistPortalRoutes.login,
    pathMatch: 'full'
  },
  { 
    path: AdminAssistPortalRoutes.login, 
    component:LoginComponent
  },
  {
    path: AdminAssistPortalRoutes.transition,
    component: TransitionComponent  
  },
  {
    path: `${AdminAssistPortalRoutes.transition}/:code`,
    component: TransitionComponent  
  },
  { 
    path: AdminAssistPortalRoutes.home, 
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () => import('@hcworkspace/admin-assist-portal/home/feature').then(m => m.AdminAssistPortalHomeFeatureModule) 
  },
  {
    path: 'externalRedirect',
    component: RedirectComponent
  },
  {
    path: '**',
    redirectTo: AdminAssistPortalRoutes.login
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule { }