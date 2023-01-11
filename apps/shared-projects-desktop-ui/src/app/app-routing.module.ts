import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsResolverService } from '@hcworkspace/shared-projects-desktop-ui/projects/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { ConnectLicenseIdGuard } from './guards/connect-license-id.guard';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  {
    path: 'login',
    component: MepLoginAuthenticateGuard,
    canActivate: [ConnectLicenseIdGuard, MepLoginAuthenticateGuard, DesktopAccessTokenGuard],
  },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'projects', redirectTo: '', pathMatch: 'full' },
  {
    path: '',
    loadChildren: () =>
      import('@hcworkspace/shared-projects-desktop-ui/projects/feature').then(
        (m) => m.SharedProjectsDesktopUiProjectsFeatureModule
      ),
    canActivate: [ConnectLicenseIdGuard, MepAuthenticateGuard],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'apiError',
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
