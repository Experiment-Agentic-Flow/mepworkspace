import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateWithoutFeatureFlag: CanActivateFn = (next) => {
  const featureFlagsApi = inject(FeatureFlagsApi);
  const router = inject(Router);

  return featureFlagsApi.featureFlagData$.pipe(
    switchMap((featureFlagData) => {
      if (featureFlagData[next.data?.redirectFeatureFlagGuard?.name]) {
        let redirect = '';
        const redirectTo = next.data?.redirectFeatureFlagGuard?.redirectTo;
        const useDefaultRedirect = next.data?.redirectFeatureFlagGuard?.useDefaultRedirect;
        if (useDefaultRedirect === false && redirectTo !== '') {
          redirect = redirectTo;
        }
        return buildTree(redirect);
      } else {
        return of(true);
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
