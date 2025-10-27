import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  canActivateWithValidAuthentication,
  LoginComponent,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { homePageRoutes } from '@hcworkspace/materials-gpt/home-page/feature';
import { feedmeRoutes } from '@hcworkspace/materials-gpt/feedme/feature';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectComponent },
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'logout',
    component: LogoutComponent,
  },
  {
    path: 'home',
    children: [...homePageRoutes],
    canActivate: [canActivateWithValidAuthentication],
  },
  {
    path: 'feedme',
    children: [...feedmeRoutes],
    canActivate: [canActivateWithValidAuthentication],
  },
];

@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
