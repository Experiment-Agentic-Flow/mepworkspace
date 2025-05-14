import { Route } from '@angular/router';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';

export const appRoutes: Route[] = [
  {
    path: '',
    canActivate: [canActivateWithValidAuthentication],
    pathMatch: 'full'
},
  {
    path: 'login',
    component: LoginComponent,
    data: {
    },
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    data: {
    },
  },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
    },
  },
];
