import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';

export const canActivateWithValidAuthentication: CanActivateFn = () => {
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return mepAuthenticateFacade.validAuthentication$.pipe(
    switchMap((valid) => {
      if (valid) {
        mepAuthenticateFacade.authenticatedLogin();
        return of(true);
      } else {
        return buildTree(AdminAssistPortalRoutes.Transition);
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
