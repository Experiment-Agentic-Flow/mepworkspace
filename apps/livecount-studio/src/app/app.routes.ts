import { inject } from '@angular/core';
import { Route, Router } from '@angular/router';
import { LoginComponent } from '../components/login.component';
import { LogoutComponent } from '../components/logout.component';
import { MainComponent } from '../components/main/main.component';
import { tidAccessToken } from '../utils/access';

export const appRoutes: Route[] = [
  {
    path: '',
    component: MainComponent,
    canActivate: [
      () => {
        const router = inject(Router);
        return tidAccessToken() ? true : router.createUrlTree(['/login']);
      },
    ],
  },
  { path: 'login', component: LoginComponent },
  { path: 'logout', component: LogoutComponent },
  { path: '**', redirectTo: '' },
];
