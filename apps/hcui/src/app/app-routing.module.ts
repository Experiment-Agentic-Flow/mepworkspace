import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent, AuthguardService } from '@hcworkspace/authenticate';
import { estimatesRoutes } from '@hcworkspace/estimates';
import { accountRoutes } from '@hcworkspace/account';
import { presentationRoutes } from '@hcworkspace/presentation';
import { licenseRoutes } from '@hcworkspace/license';

const appRoutes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent},
    { path: 'login/:code', component: LoginComponent},
    { path: 'estimates', children: estimatesRoutes, canActivate: [AuthguardService]}, 
    { path: 'account', children: accountRoutes, canActivate: [AuthguardService]}, 
    { path: 'presentation', children: presentationRoutes, canActivate: [AuthguardService]}, 
    { path: 'licensing', children: licenseRoutes, canActivate: [AuthguardService]}
  ];
  
  @NgModule({
    imports: [RouterModule.forRoot(appRoutes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }