import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

export const canActivateWithActiveDrawings: CanActivateFn = (next) => {
  const drawingsApi = inject(DrawingsApi);
  const router = inject(Router);

  return drawingsApi.allActiveDrawings().length ? true : router.parseUrl(next.data?.drawingsGuard?.redirectTo);
};
