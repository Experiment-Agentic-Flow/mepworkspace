import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsFacade, drawingsLoadError, drawingsLoaded } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { Observable, merge, of, throwError } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class DrawingsResolver {
  constructor(
    private actions$: Actions,
    private autocountApi: AutocountApi,
    private drawingsFacade: DrawingsFacade,
    private router: Router,
    private estimatesApi: EstimatesApi,
  ) {}

  resolve(): Observable<boolean> {
    this.estimatesApi.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      this.drawingsFacade.loadAll(estimateId);
      this.autocountApi.loadDoneAIDetectionsForEstimate(estimateId);
    });

    const waitForResolver = this.router.getCurrentNavigation().extras?.state?.waitForResolver ?? false;
    if (!waitForResolver) {
      return of(true);
    }

    const success$ = this.actions$.pipe(
      ofType(drawingsLoaded),
      switchMap((action) => {
        if (action.drawings.filter((x) => x.isDigitalDrawing).length > 0) {
          this.router.navigate(['estimate-takeoff']);
        } else {
          this.router.navigate(['graphical-takeoff']);
        }
        return of(true);
      })
    );

    const error$ = merge(this.actions$.pipe(ofType(drawingsLoadError))).pipe(
      switchMap((drawingsError) => throwError(drawingsError))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
