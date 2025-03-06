import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

export const canActivateWithFeatureFlag: CanActivateFn = (next) => {
  const stateService = inject(StateService);
  const router = inject(Router);

  return stateService.featureFlagData$.pipe(
    switchMap((featureFlagData) => {
      if (featureFlagData[next.data?.featureFlagGuard?.name]) {
        return of(true);
      }

      // Else: redirect to default home path or a custom path
      let redirect = '';
      const redirectTo = next.data?.featureFlagGuard?.redirectTo;
      const useDefaultRedirect = next.data?.featureFlagGuard?.useDefaultRedirect;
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
