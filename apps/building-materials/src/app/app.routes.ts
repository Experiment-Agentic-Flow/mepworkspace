import { Route } from '@angular/router';
import {
  canActivateWithValidAuthentication,
  LoginComponent,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { fileProcessingRoutes } from '@hcworkspace/building-materials/file-processing/feature';

export const appRoutes: Route[] = [
  { path: 'externalRedirect', component: RedirectComponent },
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent },
  { path: '', redirectTo: 'file-processing', pathMatch: 'full' },
  {
    path: 'logout',
    component: LogoutComponent,
  },
  {
    path: 'file-processing',
    children: [...fileProcessingRoutes],
    // canActivate: [canActivateWithValidAuthentication],
  },
];
