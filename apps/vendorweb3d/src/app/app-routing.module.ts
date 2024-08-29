import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { AppComponent } from './app.component';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { searchRoutes } from '@hcworkspace/vendorweb3d/search/feature';
import { homePageRoutes } from '@hcworkspace/vendorweb3d/homepage/feature';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', component: AppComponent, canActivate: [MepAuthenticateGuard] },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
      topBarElements: {
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'customers',
    canActivate: [],
    component: MepCustomerComponent,
    resolve: { CustomerResolverService },
  },
  {
    path: 'homePage',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    children: [...homePageRoutes],
  },
  {
    path: 'search',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    children: [...searchRoutes],
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
