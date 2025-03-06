import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { ConnectLicenseIdGuard } from './guards/connect-license-id.guard';
import { DesktopAccessTokenLoginGuard } from './guards/desktop-access-token-login.guard';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';

const routes: Routes = [
  {
    path: 'externalRedirect',
    component: RedirectComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login',
    component: DesktopAccessTokenLoginGuard,
    canActivate: [ConnectLicenseIdGuard, DesktopAccessTokenLoginGuard],
  },
  { path: 'login/:code', component: DesktopAccessTokenLoginGuard, canActivate: [DesktopAccessTokenLoginGuard] },
  { path: 'projects', redirectTo: '', pathMatch: 'full' },
  {
    path: '',
    loadChildren: () =>
      import('@hcworkspace/spdui/projects/feature').then((m) => m.SharedProjectsDesktopUiProjectsFeatureModule),
    canActivate: [ConnectLicenseIdGuard, DesktopAccessTokenGuard],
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
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
