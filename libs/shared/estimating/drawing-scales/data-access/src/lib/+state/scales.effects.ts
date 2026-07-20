import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ScalesActions from './scales.actions';
import { ScalesActionTypes } from './scales.actions';
import { map, catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { ScalesService } from '../services/scales.service';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ScalesFacade } from './scales.facade';

@Injectable()
export class ScalesEffects {
  constructor(
    private actions$: Actions,
    private scalesService: ScalesService,
    private scalesFacade: ScalesFacade
  ) {}

  loadScales$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ScalesActionTypes.loadScales),
      switchMap(() => {
        return this.scalesService.getScales().pipe(
          map((data: any) => {
            return ScalesActions.loadScalesSuccess({ payload: data });
          }),
          catchError((_) => of(ScalesActions.loadScalesError()))
        );
      })
    )
  );

  createScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ScalesActionTypes.createScale),
      switchMap((scale: Scale) => {
        return this.scalesService.createScale(scale).pipe(
          map((data: Scale) => {
            return ScalesActions.createScaleSuccess({ payload: data });
          }),
          catchError((_) => of(ScalesActions.createScaleError()))
        );
      })
    )
  );

  deleteScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ScalesActionTypes.deleteScale),
      withLatestFrom(this.scalesFacade.getSelectedScaleId$),
      switchMap(([_, selectedScaleId]) => {
        return this.scalesService.deleteScale(selectedScaleId).pipe(
          map((_) => {
            return ScalesActions.deleteScaleSuccess({ scaleId: selectedScaleId });
          }),
          catchError((_) => of(ScalesActions.deleteScaleFailed()))
        );
      })
    )
  );
}
