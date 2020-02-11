import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AuthguardService, LoginComponent } from '@hcworkspace/authenticate';

import { RedirectGuard } from './services/redirect.guard';
import { librariesRoutes } from '@hcworkspace/twine-libraries';
import { estimatingRoutes } from '@hcworkspace/twine-estimate';

// For development experimentation.
import { SandBoxModule } from "../../../../libs/twine-libraries/src/lib/sandbox/SandBoxModule";
import { TwineFeatureGuard } from './services/twine-feature.guard';

const appRoutes: Routes = [

    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: 'login', component: LoginComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'libraries', children: [...librariesRoutes], canActivate: [AuthguardService, TwineFeatureGuard] },
    { path: 'estimates', children: [...estimatingRoutes], canActivate: [AuthguardService] },
    // TODO: Probably should redirect to dashboard, but since we don't have that yet... libraries it is.
    { path: '**', redirectTo: 'libraries' },
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [
        RouterModule.forRoot(appRoutes, {scrollPositionRestoration: 'enabled' }),
        SandBoxModule
    ],
    exports: [RouterModule]
})
export class AppRoutingModule { }
