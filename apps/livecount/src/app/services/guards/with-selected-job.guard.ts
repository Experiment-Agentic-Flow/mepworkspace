import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateWithSelectedJob: CanActivateFn = (next) => {
  const estimatesFacade = inject(EstimatesFacade);
  const router = inject(Router);

  return estimatesFacade.selectedEstimate$.pipe(
    switchMap((job) => {
      return job ? of(true) : buildTree(next.data?.jobsGuard?.redirectTo);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
