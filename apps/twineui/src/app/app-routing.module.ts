import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent, MepAuthGuard } from '@hcworkspace/mepauthenticate';

import { RedirectGuard } from './services/redirect.guard';
import { librariesRoutes } from '@hcworkspace/twine-libraries';
import { estimatingRoutes } from '@hcworkspace/twine-estimate';
import { WbsCreateComponent, WbsComponent } from '@hcworkspace/work-breakdown-structures';

// For development experimentation.
import { SandBoxModule } from "../../../../libs/twine-libraries/src/lib/sandbox/SandBoxModule";
import { TwineFeatureGuard } from './services/twine-feature.guard';
import { TeklaLicenseGuard, TeklaCustomerGuard, LicenseErrorsComponent } from '@hcworkspace/teklalicense';
import { UnitComponent } from '@hcworkspace/units';

const appRoutes: Routes = [

  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: '', children: [...librariesRoutes] , canActivate: [TwineFeatureGuard, TeklaLicenseGuard, TeklaCustomerGuard]},
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent },
  { path: 'libraries', children: [
    ...librariesRoutes,
  { path: 'wbs/create', component: WbsCreateComponent, canActivate: [MepAuthGuard, TwineFeatureGuard] },
  { path: 'wbs/:wbsId', component: WbsComponent, canActivate: [MepAuthGuard, TwineFeatureGuard] }] },
  { path: 'estimates', children: [...estimatingRoutes] },
  { path: 'units/unitstable', component: UnitComponent, canActivate: [MepAuthGuard, TwineFeatureGuard] },
  { path: 'error', component: LicenseErrorsComponent },
  // TODO: Probably should redirect to dashboard, but since we don't have that yet... libraries it is.
  // { path: '**', redirectTo: 'libraries' },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [
    RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' }),
    SandBoxModule
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
