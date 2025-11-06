import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { AgentNameGuard } from './guards/agent-name.guard';
import { AppComponent } from './app.component';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';
import { DesktopAccessTokenLoginGuard } from './guards/desktop-access-token-login.guard';


const routes: Routes = [
  {
    path: 'externalRedirect',
    component: RedirectComponent,
    data: {},
  },
  {
    path: 'login',
    component: DesktopAccessTokenLoginGuard,
    canActivate: [AgentNameGuard, DesktopAccessTokenLoginGuard],
  },
  { path: 'login/:code', component: DesktopAccessTokenLoginGuard, canActivate: [DesktopAccessTokenLoginGuard] },
  {
    path: '',
    component: AppComponent,
    canActivate: [AgentNameGuard, DesktopAccessTokenGuard],
    data: {},
  },
];

@NgModule({
  imports: [CommonModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
