import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent, AuthguardService } from '@hcworkspace/authenticate';

import { RedirectGuard } from './services/redirect.guard';
import { librariesRoutes } from '@hcworkspace/twine-libraries';


const appRoutes: Routes = [

    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: 'login', component: LoginComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'dashboard', component: RedirectGuard, canActivate: [AuthguardService] },
    { path: 'libraries', children: [...librariesRoutes], canActivate: [AuthguardService] },
    { path: '*', redirectTo: 'dashboard' },
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, {scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})
export class AppRoutingModule { }
