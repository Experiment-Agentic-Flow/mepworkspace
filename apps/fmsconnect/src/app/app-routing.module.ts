import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';
import { ProjectIdGuard } from './guards/project-id.guard';
import { DesktopAccessTokenLoginGuard } from './guards/desktop-access-token-login.guard';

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
    canActivate: [ProjectIdGuard, DesktopAccessTokenLoginGuard],
  },
  {
    path: 'login/:code',
    component: DesktopAccessTokenLoginGuard,
    canActivate: [DesktopAccessTokenLoginGuard],
  },
  {
    path: '',
    loadChildren: () => import('@hcworkspace/fmsconnect/feature').then((m) => m.FmsConnectFeatureModule),
    canActivate: [ProjectIdGuard, DesktopAccessTokenGuard],
    data: {},
  },
];

@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
