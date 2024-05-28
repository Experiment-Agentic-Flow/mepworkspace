import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  DrawingsActionTypes,
  DrawingsFacade,
  DrawingsLoaded,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { Observable, merge, of, throwError } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class DrawingsResolver {
  constructor(
    private actions$: Actions,
    private autocountApi: AutocountApi,
    private drawingsFacade: DrawingsFacade,
    private router: Router,
    private stateService: StateService
  ) {}

  resolve(): Observable<boolean> {
    let selectedEstimateId;

    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      selectedEstimateId = estimateId;
      this.drawingsFacade.loadAll(estimateId);
      this.autocountApi.loadDoneAIDetectionsForEstimate(estimateId);
    });

    this.drawingsFacade.loaded$
      .pipe(
        filter((x) => x === true),
        take(1)
      )
      .subscribe((_) => {
        this.drawingsFacade.getDrawingsWithAnnotations(selectedEstimateId);
      });

    const waitForResolver = this.router.getCurrentNavigation().extras?.state?.waitForResolver ?? false;
    if (!waitForResolver) {
      return of(true);
    }

    const success$ = this.actions$.pipe(
      ofType<DrawingsLoaded>(DrawingsActionTypes.DrawingsLoaded),
      switchMap((action) => {
        if (action.payload.filter((x) => x.isDigitalDrawing).length > 0) {
          this.router.navigate(['estimate-takeoff']);
        } else {
          this.router.navigate(['graphical-takeoff']);
        }
        return of(true);
      })
    );

    const error$ = merge(this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoadError))).pipe(
      switchMap((drawingsError) => throwError(drawingsError))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
