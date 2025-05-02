import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { uploadsRoutes } from '@hcworkspace/quick-adds-assistant/uploads/feature';
import {
  canActivateWithValidAuthentication,
  LoginComponent,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectComponent },
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent },
  { path: '', redirectTo: 'uploads', pathMatch: 'full' },
  {
    path: 'logout',
    component: LogoutComponent,
  },
  {
    path: 'customers',
    canActivate: [canActivateWithValidAuthentication],
    component: MepCustomerComponent,
    resolve: { CustomerResolverService },
  },
  {
    path: 'uploads',
    children: [...uploadsRoutes],
    canActivate: [canActivateWithValidAuthentication],
  },
];

@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
