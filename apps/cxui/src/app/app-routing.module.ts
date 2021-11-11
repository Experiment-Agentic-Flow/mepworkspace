
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';

import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license-v3/feature';
import { WelcomeComponent } from './components/welcome/welcome.component';
import { RedirectGuard } from './services/redirect.guard';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', redirectTo: 'welcome', pathMatch: 'full' },
  {
    path: 'eula',
    loadChildren: () =>
      import('@hcworkspace/shared/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
  },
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
  {
    path: 'region',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () => import('@hcworkspace/shared/application-settings/feature').then(m => m.SharedApplicationSettingsFeatureModule)
  },
  {
    path: 'companysettings',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () => import('@hcworkspace/shared/application-settings/feature').then(m => m.SharedApplicationSettingsFeatureModule)
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
