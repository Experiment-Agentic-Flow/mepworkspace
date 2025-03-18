import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';

export const canActivateCustomerSelection: CanActivateFn = () => {
  const estimatesFacade = inject(EstimatesFacade);
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return combineLatest([mepAuthenticateFacade.hasIdToken$, estimatesFacade.nextEstimate$]).pipe(
    switchMap(([hasIdToken, nextEstimate]) => {
      if (!hasIdToken && !nextEstimate) {
        // If id token is not set, then user is from a desktop app
        // and if next estimate is not set, they must await a "setJobActive" message to set the next estimate.
        return buildTree(`${ROUTE_PATHS.SET_JOB}/`);
      }

      return of(true);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
