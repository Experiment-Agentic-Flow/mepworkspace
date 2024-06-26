import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { CustomerResolverService, MepCustomerComponent } from "@hcworkspace/shared/platform/mep-license/feature";
import { AppComponent } from "./app.component";

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', component: AppComponent, canActivate: [MepAuthenticateGuard] },
  {
    path: 'customers',
    canActivate: [],
    component: MepCustomerComponent,
    resolve: { CustomerResolverService },
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
