import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

/** Key used to store the return URL in sessionStorage during auth flow */
const AUTH_RETURN_URL_KEY = 'auth_return_url';

export const canActivateWithValidAuthentication: CanActivateFn = () => {
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return mepAuthenticateFacade.validAuthentication$.pipe(
    switchMap((valid) => {
      if (valid) {
        mepAuthenticateFacade.authenticatedLogin();
        return of(true);
      } else {
        // Store the current URL so we can return here after authentication
        // Use browser URL (window.location) because router.url might still be '/' at this point
        const browserUrl = window.location.pathname + window.location.search;
        const routerUrl = router.url;
        
        // Prefer browser URL since it reflects the actual requested URL
        const urlToStore = browserUrl && browserUrl !== '/' ? browserUrl : routerUrl;
        
        // Only store if we're not already on login/auth-related pages
        if (urlToStore && !urlToStore.includes('/login') && !urlToStore.includes('/externalRedirect')) {
          sessionStorage.setItem(AUTH_RETURN_URL_KEY, urlToStore);
        }
        return buildTree('login');
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
