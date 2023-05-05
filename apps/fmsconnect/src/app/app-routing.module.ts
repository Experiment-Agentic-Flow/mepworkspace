import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import {
    MepAuthenticateGuard,
    MepLoginAuthenticateGuard,
  } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';
import { ProjectIdGuard } from './guards/project-id.guard';
import { BrowserModule } from '@angular/platform-browser';

const routes: Routes = [
    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { 
        path: 'login',
        component: MepLoginAuthenticateGuard,
        canActivate: [DesktopAccessTokenGuard, ProjectIdGuard, MepLoginAuthenticateGuard]
    },
    { 
      path: 'login/:code', 
      component: MepLoginAuthenticateGuard, 
      canActivate: [MepLoginAuthenticateGuard] 
    },
    {
        path: '',
        loadChildren: () =>
          import('@hcworkspace/fmsconnect/feature').then(
            (m) => m.FmsConnectFeatureModule
          ),
        canActivate: [DesktopAccessTokenGuard, ProjectIdGuard, MepAuthenticateGuard],
        data: {},
    },
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [BrowserModule, RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
    exports: [RouterModule],
})

export class AppRoutingModule {}