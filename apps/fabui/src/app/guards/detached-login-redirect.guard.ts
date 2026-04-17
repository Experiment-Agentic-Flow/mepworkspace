import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const AUTH_CALLBACK_ERROR_FLAG = 'fabui.authCallback401';

export const canActivateDetachedLoginRedirect: CanActivateFn = () => {
  const router = inject(Router);

  // If a detached popup is pushed to /login by shared auth flows,
  // keep the popup on its dedicated route.
  if (window.location.pathname.includes('/login') && Boolean(window.opener)) {
    return router.parseUrl('/detached-bom');
  }

  // If callback token exchange returned 401, drop stale code params and restart auth cleanly.
  const hasAuthCallbackError = sessionStorage.getItem(AUTH_CALLBACK_ERROR_FLAG) === 'true';
  const hasCodeQueryParam = new URLSearchParams(window.location.search).has('code');

  if (hasAuthCallbackError && hasCodeQueryParam) {
    sessionStorage.removeItem(AUTH_CALLBACK_ERROR_FLAG);
    return router.parseUrl('/login');
  }

  return true;
};
