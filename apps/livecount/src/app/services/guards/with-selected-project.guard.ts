import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';

export const canActivateWithSelectedProject: CanActivateFn = (route) => {
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const projectsFacade = inject(ProjectsFacade);
  const livecountConnectLicenseService = inject(LivecountConnectLicenseService);
  const router = inject(Router);

  return combineLatest([
    livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(take(1)),
    mepAuthenticateFacade.hasIdToken$.pipe(take(1)),
    projectsFacade.selectedProjectId$.pipe(take(1)),
  ]).pipe(
    map(([enableTrimbleConnectProjects, isStandaloneBrowserApp, selectedProjectId]) => {
      if (enableTrimbleConnectProjects && isStandaloneBrowserApp && !selectedProjectId) {
        return buildTree(route.data?.projectGuard?.redirectTo);
      }

      return true;
    })
  );

  function buildTree(url: string) {
    return router.parseUrl(url);
  }
};
