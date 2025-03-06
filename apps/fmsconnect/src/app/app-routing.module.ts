import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';
import { ProjectIdGuard } from './guards/project-id.guard';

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
    component: LoginComponent,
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
    canActivate: [ProjectIdGuard, DesktopAccessTokenGuard],
  },
  {
    path: 'login/:code',
    component: LoginComponent,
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
    path: '',
    loadChildren: () => import('@hcworkspace/fmsconnect/feature').then((m) => m.FmsConnectFeatureModule),
    canActivate: [ProjectIdGuard, canActivateWithValidAuthentication],
    data: {},
  },
];

@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
