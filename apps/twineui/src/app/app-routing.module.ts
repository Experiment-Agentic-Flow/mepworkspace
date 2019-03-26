import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';

import { CustomersComponent, CustomerGuard } from '@hcworkspace/license';
import { LoginComponent, AuthguardService, TheronGuard } from '@hcworkspace/authenticate';

import { RedirectGuard } from './services/redirect.guard';
import { dashboardRoutes } from '@hcworkspace/twine-dashboard';
import { librariesRoutes } from '@hcworkspace/twine-libraries';


const appRoutes: Routes = [

    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    //{ path: '', component: CustomersComponent, canActivate: [AuthguardService, CustomerGuard] },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full'},
    { path: 'login', component: LoginComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'dashboard', children: [...dashboardRoutes], canActivate: [AuthguardService] },
    { path: 'libraries', children: [...librariesRoutes], canActivate: [AuthguardService] }
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, {scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})
export class AppRoutingModule { }
