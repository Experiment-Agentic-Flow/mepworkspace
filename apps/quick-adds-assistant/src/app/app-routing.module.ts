import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { CustomerResolverService, MepCustomerComponent } from "@hcworkspace/shared/platform/mep-license/feature";
import { LoginComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { TopBarElements } from "@hcworkspace/shared/application/navigation/model";
import { uploadsRoutes } from '@hcworkspace/quick-adds-assistant/uploads/feature';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectComponent},
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent, },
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
    path: 'uploads',
    children: [...uploadsRoutes],
  },
];

@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}