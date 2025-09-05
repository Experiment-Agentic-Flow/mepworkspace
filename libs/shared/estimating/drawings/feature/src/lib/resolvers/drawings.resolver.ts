import { inject } from '@angular/core';
import { Navigation, ResolveFn, Router } from '@angular/router';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsFacade, drawingsLoadError, drawingsLoaded } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Actions, ofType } from '@ngrx/effects';
import { merge, of, throwError } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

export const drawingsResolver: ResolveFn<boolean> = () => {
  const actions$ = inject(Actions);
  const autocountApi = inject(AutocountApi);
  const drawingsFacade = inject(DrawingsFacade);
  const router = inject(Router);
  const estimatesApi = inject(EstimatesApi);

  estimatesApi.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
    drawingsFacade.loadAll(estimateId);
    autocountApi.loadDoneAIDetectionsForEstimate(estimateId);
  });

  const currentNav: Navigation | null = router.getCurrentNavigation();
  const waitForResolver = currentNav?.extras?.state?.waitForResolver ?? false;

  if (!waitForResolver) {
    return of(true);
  }

  const success$ = actions$.pipe(
    ofType(drawingsLoaded),
    switchMap((action) => {
      if (action.drawings.filter((x) => x.isDigitalDrawing).length > 0) {
        router.navigate(['estimate-takeoff']);
      } else {
        router.navigate(['graphical-takeoff']);
      }
      return of(true);
    })
  );

  const error$ = merge(actions$.pipe(ofType(drawingsLoadError))).pipe(
    switchMap((drawingsError) => throwError(() => drawingsError))
  );

  return merge(success$, error$).pipe(take(1));
};
