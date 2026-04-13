import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const canActivateDetachedLoginRedirect: CanActivateFn = () => {
  const router = inject(Router);

  // If a detached popup is pushed to /login by shared auth flows,
  // keep the popup on its dedicated route.
  if (window.location.pathname.includes('/login') && Boolean(window.opener)) {
    return router.parseUrl('/detached-bom');
  }

  return true;
};
