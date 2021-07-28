import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ScalesActions from './scales.actions';
import { ScalesActionTypes } from './scales.actions';
import { map, catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ScalesService } from '../services/scales.service';
import { Scale } from '@hcworkspace/data-models/estimate-models';


@Injectable()
export class ScalesEffects {
  constructor(
    private actions$: Actions,
    private scalesService: ScalesService) { }

  loadScales$ = createEffect(() => this.actions$.pipe(
    ofType(ScalesActionTypes.loadScales),
    switchMap(() => {
      return this.scalesService.getScales().pipe(
        map((data: any) => {
          return ScalesActions.loadScalesSuccess({ payload: data });
        }),
        catchError(_ => {
          return of(
            ScalesActions.loadScalesError());
        })
      );
    })
  ));

  createScale$ = createEffect(() => this.actions$.pipe(
    ofType(ScalesActionTypes.createScales),
    switchMap((scale: Scale) => {
      return this.scalesService.createScale(scale).pipe(
        map((data: Scale) => {
          return ScalesActions.createScalesSuccess({ payload: data });
        }),
        catchError(_ => {
          return of(
            ScalesActions.createScalesError());
        })
      )
    })
  ))
}