import { inject } from '@angular/core';
import { Route, Router } from '@angular/router';
import { AgentNameGuard } from './guards/agent-name.guard';
import { AppComponent } from './app.component';
import { LoginComponent } from './login/login.component';
import {
  canActivateWithValidAuthentication
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { HomeComponent } from './home/home.component';

export const appRoutes: Route[] = [
  {
    path: 'externalRedirect',
    component: RedirectComponent,
    data: {},
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [AgentNameGuard],
    data: {},
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    canActivate: [AgentNameGuard],
    data: {},
  },
  {
      path: '',
      component: HomeComponent,
      canActivate: [AgentNameGuard , canActivateWithValidAuthentication],
      data: {},
  },
];
