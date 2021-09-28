import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as StylesActions from './styles.actions';
import { StylesActionTypes } from './styles.actions';
import { map, catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { StylesService } from '../services/styles.service';

@Injectable()
export class StylesEffects {
  constructor(
    private actions$: Actions,
    private stylesService: StylesService) { }

  loadStyles$ = createEffect(() => this.actions$.pipe(
    ofType(StylesActionTypes.loadStyles),
    switchMap(() => {
      return this.stylesService.getStyles().pipe(
        map((data: any) => {
          return StylesActions.loadStylesSuccess({ payload: data });
        }),
        catchError(_ => {
          return of(
            StylesActions.loadStylesError());
        })
      );
    })
  ));

}