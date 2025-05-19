import { Route } from '@angular/router';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'login',
    component: LoginComponent,
    data: {},
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    data: {},
  },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {},
  },
  {
    path: 'home',
    loadComponent: () => import('./hello-world-page.component').then(m => m.HelloWorldPageComponent),
  },
];
