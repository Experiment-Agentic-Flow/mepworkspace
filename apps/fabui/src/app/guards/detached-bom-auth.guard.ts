import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

function isDetachedBomRoute(routeUrl?: string): boolean {
  return routeUrl?.includes('/detached-bom') || window.location.pathname.includes('/detached-bom');
}

function hasOpenerWindow(): boolean {
  return Boolean(window.opener);
}

export const canActivateDetachedBom: CanActivateFn = (_, state) => {
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  // Detached BOM opens in a separate window and may rely on opener auth context.
  if (isDetachedBomRoute(state?.url) && hasOpenerWindow()) {
    return true;
  }

  return mepAuthenticateFacade.validAuthentication$.pipe(
    switchMap((valid) => {
      if (valid) {
        mepAuthenticateFacade.authenticatedLogin();
        return of(true);
      }

      return of(router.parseUrl('login'));
    })
  );
};
