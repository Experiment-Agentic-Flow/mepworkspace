import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import {
    MepAuthenticateGuard,
    MepLoginAuthenticateGuard,
  } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';
import { ProjectIdGuard } from './guards/project-id.guard';

const routes: Routes = [
    { 
        path: 'login',
        component: MepLoginAuthenticateGuard,
        canActivate: [MepLoginAuthenticateGuard,DesktopAccessTokenGuard]
    },
    {
        path: '',
        loadChildren: () =>
          import('@hcworkspace/fmsconnect/feature').then(
            (m) => m.FmsConnectFeatureModule
          ),
        canActivate: [DesktopAccessTokenGuard, ProjectIdGuard, MepAuthenticateGuard],
      },
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
    exports: [RouterModule],
})

export class AppRoutingModule {}