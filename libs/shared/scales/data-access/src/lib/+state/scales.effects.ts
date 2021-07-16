import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ScalesActions from './scales.actions';
import { map, catchError, concatMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ScalesService } from '../services/scales.service';


@Injectable()
export class ScalesEffects {
  constructor(
    private actions$: Actions<ScalesActions.ScalesActionsUnion>,
    private scalesService: ScalesService) { }

  loadScales$ = createEffect(() => this.actions$.pipe(
    ofType(ScalesActions.loadScales.type),
    concatMap(action => {
      return this.scalesService.getScales().pipe(
        map(scales => {
          return ScalesActions.loadScalesSuccess(scales);
        }),
        catchError(_ => {
          return of(
            ScalesActions.loadScalesError());
          })
      );
    })
  ));

}