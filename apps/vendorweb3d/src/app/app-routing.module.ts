import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { MepLoginAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { searchRoutes } from '@hcworkspace/vendorweb3d/search/feature';
import { homePageRoutes } from '@hcworkspace/vendorweb3d/homepage/feature';
import { manufacturersRoutes } from '@hcworkspace/vendorweb3d/manufacturers/feature';
import { supportRoutes } from '@hcworkspace/vendorweb3d/support/feature';
import { requestLicenseRoutes } from '@hcworkspace/vendorweb3d/request-license/feature';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', redirectTo: 'homepage', pathMatch: 'full' },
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
    path: 'homepage',
    children: [...homePageRoutes],
  },
  {
    path: 'search',
    children: [...searchRoutes],
  },
  {
    path: 'manufacturers',
    children: [...manufacturersRoutes],
  },
  {
    path: 'support',
    children: [...supportRoutes],
  },
  {
    path: 'request-license',
    children: [...requestLicenseRoutes],
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
