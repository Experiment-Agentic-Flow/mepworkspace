import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';

export const canActivateCustomerSelection: CanActivateFn = () => {
  const livecountJobsFacade = inject(LivecountJobsFacade);
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return combineLatest([mepAuthenticateFacade.hasIdToken$, livecountJobsFacade.pendingJobToSelect$]).pipe(
    switchMap(([hasIdToken, pendingJobToSelect]) => {
      if (!hasIdToken && !pendingJobToSelect) {
        // If id token is not set, then user is from a desktop app
        // and if there is no pending job to select, they must await a "setJobActive" message to set the pending job.
        return buildTree(`${ROUTE_PATHS.SET_JOB}/`);
      }

      return of(true);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
