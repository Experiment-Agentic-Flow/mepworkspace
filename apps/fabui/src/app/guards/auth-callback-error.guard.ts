import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const AUTH_CALLBACK_ERROR_FLAG = 'fabui.authCallback401';

export const canActivateApiErrorForAuthCallback: CanActivateFn = () => {
  const router = inject(Router);
  const hasAuthCallback401 = sessionStorage.getItem(AUTH_CALLBACK_ERROR_FLAG) === 'true';

  if (!hasAuthCallback401) {
    return true;
  }

  sessionStorage.removeItem(AUTH_CALLBACK_ERROR_FLAG);
  return router.parseUrl('/login');
};
