import { Route } from '@angular/router';
import {
  canActivateWithValidAuthentication,
  LoginComponent,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { fileGenerationRoutes } from '@hcworkspace/building-materials-publications/file-generation/feature';

export const appRoutes: Route[] = [
  { path: 'externalRedirect', component: RedirectComponent },
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent },
  { path: '', redirectTo: 'file-generation', pathMatch: 'full' },
  {
    path: 'logout',
    component: LogoutComponent,
  },
  {
    path: 'file-generation',
    children: [...fileGenerationRoutes],
    // canActivate: [canActivateWithValidAuthentication],
  },
];
