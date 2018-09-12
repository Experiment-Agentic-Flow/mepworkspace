import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AccountComponent } from './containers/account/account.component';
import { AuthgardService } from '@hcworkspace/authenticate';
import { ViewComponent } from './components/view/view.component';
export const accountRoutes: Route[] = [
  { path: '', component: AccountComponent, canActivate: [AuthgardService] },
  { path: 'view', component: ViewComponent, canActivate: [AuthgardService] }
];

@NgModule({
  imports: [CommonModule, RouterModule],
  declarations: [AccountComponent, ViewComponent]
})
export class AccountModule {

}
