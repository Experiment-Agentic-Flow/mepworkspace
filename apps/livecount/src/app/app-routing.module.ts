import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { Route, RouterModule, Routes } from '@angular/router';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

// TODO: these libraries shared with hcui are not in a shared scope
import { MepCustomerComponent, CustomerResolverService } from '@hcworkspace/shared/mep-license/feature';
import { EstimatesGuard, estimatesRoutes } from '@hcworkspace/hcui/estimates/feature';
import { DrawingsResolver } from '@hcworkspace/hcui/drawings/feature';
import { CustomerGuard } from './services/guards/customer.guard';
import { ROUTE_PATHS } from './app.constants';
import { DrawingsCanvasBaseComponent } from '@hcworkspace/shared/annotations/feature';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { CanvasFrameworkResolver } from '@hcworkspace/canvas';

const graphicalTakeofRoutes: Route[] = [
  {
    path: '',
    component: DrawingsCanvasBaseComponent,
    canActivate: [MepAuthenticateGuard, EstimatesGuard],
    data: {
      estimatesGuard: { redirectTo: ROUTE_PATHS.ESTIMATES }
    }
  }
];


const routes: Routes = [
  { path: '', redirectTo: ROUTE_PATHS.ESTIMATES, pathMatch: 'full' },
  {
    path: ROUTE_PATHS.CUSTOMERS,
    component: MepCustomerComponent,
    canActivate: [MepAuthenticateGuard],
    resolve: { CustomerResolverService },
  },
  { path: ROUTE_PATHS.ESTIMATES, children: [...estimatesRoutes], canActivate: [MepAuthenticateGuard, CustomerGuard] },
  {
    path: ROUTE_PATHS.DRAWINGS,
    loadChildren: () =>
    import('@hcworkspace/hcui/drawings/feature').then((m) => m.HcuiDrawingsFeatureModule),
    canActivate: [MepAuthenticateGuard, EstimatesGuard],
    resolve: [DrawingsResolver],
    data: {
      estimatesGuard: { redirectTo: ROUTE_PATHS.ESTIMATES },
    },
  },
  {
    path: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/livecount/graphical-takeoff/feature').then((m) => m.LivecountGraphicalTakeoffFeatureModule),
    resolve: { DrawingsResolver, canvasFramework: CanvasFrameworkResolver },
    canActivate: [MepAuthenticateGuard, CustomerGuard, EstimatesGuard],
    data: {
      estimatesGuard: { redirectTo: ROUTE_PATHS.ESTIMATES },
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@hcworkspace/shared/user-settings/feature').then((m) => m.SharedUserSettingsFeatureModule),
    data: { featureFlagGuard: { name: 'TruEst_LC_Settings',redirectTo: ROUTE_PATHS.ESTIMATES } },
    canActivate: [ MepAuthenticateGuard, FeatureFlagGuard ]
  },
  { path: ROUTE_PATHS.TAKEOFF, redirectTo: ROUTE_PATHS.GRAPHICAL_TAKEOFF, pathMatch: 'full' },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'home/login2', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
];

@NgModule({
  declarations: [],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
