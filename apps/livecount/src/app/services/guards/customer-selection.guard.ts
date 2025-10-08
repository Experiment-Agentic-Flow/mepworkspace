import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

export const canActivateCustomerSelection: CanActivateFn = () => {
  const livecountJobsFacade = inject(LivecountJobsFacade);
  const authenticateApi = inject(AuthenticateApi);
  const router = inject(Router);

  const hasIdToken = authenticateApi.hasIdToken();
  const pendingJobToSelect = livecountJobsFacade.pendingJobToSelect();

  if (!hasIdToken && !pendingJobToSelect) {
    // If id token is not set, then user is from a desktop app
    // and if there is no pending job to select, they must await a "setJobActive" message to set the pending job.
    return router.parseUrl(`${ROUTE_PATHS.SET_JOB}/`);
  }

  return true;
};
