import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { 
    path: 'login', 
    loadChildren: () => import('@hcworkspace/admin-assist-portal/login/feature').then(m => m.AdminAssistPortalLoginFeatureModule) 
  },
  { 
    path: 'home', 
    loadChildren: () => import('@hcworkspace/admin-assist-portal/home/feature').then(m => m.AdminAssistPortalHomeFeatureModule) 
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule { }