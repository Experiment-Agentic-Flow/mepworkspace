import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { map, take } from 'rxjs/operators';

export const canActivateWithStandaloneBrowserApp: CanActivateFn = (route) => {
  const authenticateApi = inject(AuthenticateApi);
  const router = inject(Router);

  return authenticateApi.hasIdToken$.pipe(
    take(1),
    map((isStandaloneBrowserApp) => {
      if (!isStandaloneBrowserApp) {
        return buildTree(route.data?.standaloneBrowserAppGuard?.redirectTo);
      }
      return true;
    })
  );

  function buildTree(url: string) {
    return router.parseUrl(url);
  }
};
