import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateGraphicalOrEstimateTakeoff: CanActivateFn = (next) => {
  const drawingsApi = inject(DrawingsApi);
  const router = inject(Router);

  return drawingsApi.allActiveDrawings$.pipe(
    switchMap((allActiveDrawings) => {
      const hasDigitalDrawing = allActiveDrawings?.some((d) => d.isDigitalDrawing);

      if (next.routeConfig.path.includes('graphical-takeoff')) {
        return hasDigitalDrawing ? of(true) : buildTree(next.data?.estimateV2Guard?.routeEstimateTakeoff);
      }
      if (next.routeConfig.path.includes('estimate-takeoff')) {
        return !hasDigitalDrawing ? of(true) : buildTree(next.data?.estimateV2Guard?.routeGraphicalTakeoff);
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
