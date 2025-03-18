import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { StateService } from '@hcworkspace/shared/application/guard/data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateWithFeature: CanActivateFn = (next) => {
  const stateService = inject(StateService);
  const router = inject(Router);

  return stateService.license$.pipe(
    switchMap((license) => {
      if (license.features.indexOf(next.data?.featureGuard?.name) > -1) {
        return of(true);
      }

      // Else: redirect to default home path or a custom path
      let redirect = '';
      const redirectTo = next.data?.featureGuard?.redirectTo;
      const useDefaultRedirect = next.data?.featureGuard?.useDefaultRedirect;
      if (useDefaultRedirect === false && redirectTo !== '') {
        redirect = redirectTo;
      }
      return buildTree(redirect);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
