import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

export const canActivateGraphicalOrEstimateTakeoff: CanActivateFn = (next) => {
  const stateService = inject(StateService);
  const router = inject(Router);

  return stateService.allActiveDrawings$.pipe(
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
