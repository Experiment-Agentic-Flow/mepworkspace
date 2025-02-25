import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';

export const canActivateWithConnectLicense: CanActivateFn = (route) => {
  const livecountConnectLicenseService = inject(LivecountConnectLicenseService);
  const router = inject(Router);

  return livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(
    take(1),
    map((enableTrimbleConnectProjects) => {
      if (!enableTrimbleConnectProjects) {
        return buildTree(route.data?.connectLicenseGuard?.redirectTo);
      }
      return true;
    })
  );

  function buildTree(url: string) {
    return router.parseUrl(url);
  }
};
