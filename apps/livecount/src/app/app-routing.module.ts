import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

// TODO: these libraries shared with hcui are not in a shared scope
import { MepCustomerComponent, CustomerResolverService } from '@hcworkspace/hcui/mep-license/feature';
import { EstimatesGuard, estimatesRoutes } from '@hcworkspace/hcui/estimates/feature';
import { drawingRoutes, DrawingsResolver } from '@hcworkspace/hcui/drawings/feature';

import { CustomerGuard } from './services/guards/customer.guard';
import { ROUTE_PATHS } from './app.constants';
import { AppComponent } from './app.component';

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
    children: [...drawingRoutes],
    canActivate: [MepAuthenticateGuard, EstimatesGuard],
    resolve: [DrawingsResolver],
    data: {
      estimatesGuard: { redirectTo: ROUTE_PATHS.ESTIMATES },
    },
  },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  //{ path: '', component: AppComponent, canActivate: [MepAuthenticateGuard] },
];

@NgModule({
  declarations: [],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
