import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AccountComponent } from './containers/account/account.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { ViewComponent } from './components/view/view.component';
import { DevExtremeModule } from 'devextreme-angular';

export const accountRoutes: Route[] = [
  { path: '', component: AccountComponent, canActivate: [AuthguardService] },
  { path: 'view', component: ViewComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [CommonModule, RouterModule, DevExtremeModule],
  declarations: [AccountComponent, ViewComponent]
})
export class AccountModule {

}
