import { WelcomeComponent } from './components/welcome/welcome.component';
import {RedirectGuard} from "./services/redirect.guard";
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license-v3/feature';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AppComponent } from './app.component';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', component: AppComponent, canActivate: [MepAuthenticateGuard] },
  {
    path: 'customers',
    canActivate: [MepAuthenticateGuard],
    component: MepCustomerComponent,
    resolve: { CustomerResolverService },
  },
  {
    path: 'welcome',
    canActivate: [MepAuthenticateGuard],
    component: WelcomeComponent,
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
