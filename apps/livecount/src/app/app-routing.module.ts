import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

// TODO: these libraries shared with hcui are not in a shared scope
import { MepCustomerComponent, CustomerResolverService } from '@hcworkspace/hcui/mep-license/feature';
import { estimatesRoutes } from '@hcworkspace/hcui/estimates/feature';

import { AppComponent } from './app.component';
import { CustomerGuard } from './services/guards/customer.guard'

export const ESTIMATES_PATH: string = 'estimates';
export const CUSTOMERS_PATH: string = 'customers';

const routes: Routes = [
  {
    path: CUSTOMERS_PATH,
    component: MepCustomerComponent,
    canActivate: [MepAuthenticateGuard],
    resolve: { CustomerResolverService },
  },
  { path: ESTIMATES_PATH, children: [...estimatesRoutes], canActivate: [MepAuthenticateGuard, CustomerGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', component: AppComponent, canActivate: [MepAuthenticateGuard] }
]

@NgModule({
    declarations: [],
    imports: [BrowserModule, RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
