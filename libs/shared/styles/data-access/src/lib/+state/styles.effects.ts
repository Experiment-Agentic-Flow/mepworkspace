import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as StylesActions from './styles.actions';
import { StylesActionTypes } from './styles.actions';
import { map, catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { StylesService } from '../services/styles.service';
import { Style } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class StylesEffects {
  constructor(
    private actions$: Actions,
    private stylesService: StylesService) { }

  loadStyles$ = createEffect(() => this.actions$.pipe(
    ofType(StylesActionTypes.loadStyles),
    switchMap(() => {
      return this.stylesService.getStyles().pipe(
        map((data: Style[]) => {
          return StylesActions.loadStylesSuccess({ payload: data });
        }),
        catchError(_ => {
          return of(
            StylesActions.loadStylesError());
        })
      );
    })
  ));

  createStyle$ = createEffect(() => this.actions$.pipe(
    ofType(StylesActionTypes.createStyle),
    switchMap((style) => {
      return this.stylesService.createStyle(style).pipe(
        map((style: Style) => {
          return StylesActions.createStyleSuccess({ style });
        }),
        catchError(() => {
          return of(StylesActions.createStyleError())
        })
      )
    })
  ));

  editStyle$ = createEffect(() => this.actions$.pipe(
    ofType(StylesActions.editStyle),
    switchMap((action) => {
      return this.stylesService.updateStyle(action.style).pipe(
        map((isSucceed: boolean) => {
          if (isSucceed) {
            return StylesActions.editStyleSuccess({ style: action.style });
          } else {
            return StylesActions.editStyleError();
          }
        }),
        catchError(() => {
          return of(StylesActions.editStyleError());
        })
      );
    })
  ));
}
