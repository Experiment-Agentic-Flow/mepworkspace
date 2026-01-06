import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

// Storage key for the intended URL after login
export const AUTH_RETURN_URL_KEY = 'auth_return_url';

export const canActivateWithValidAuthentication: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return mepAuthenticateFacade.validAuthentication$.pipe(
    switchMap((valid) => {
      if (valid) {
        mepAuthenticateFacade.authenticatedLogin();
        return of(true);
      } else {
        // Store the intended URL in sessionStorage so it survives the OAuth redirect
        const returnUrl = state.url;
        if (returnUrl && returnUrl !== '/' && !returnUrl.includes('/login')) {
          sessionStorage.setItem(AUTH_RETURN_URL_KEY, returnUrl);
        }
        return buildTree('login');
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
