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
          const defaultStyle: Style = { id: 'default', name: 'Default', pointStyle: null, linePattern: 'Solid', pointSize: 10, strokeWidth: 7, highlighterWidth: 20, pointColor: '#00437b', fillColor: '#009ad9', lineColor: '#00437b', highlighterColor: '#ffff00', transparency: '0%' };
          const allStyles = [defaultStyle, ...data];
          return StylesActions.loadStylesSuccess({ payload: allStyles });
        }),
        catchError(_ => {
          return of(
            StylesActions.loadStylesError());
        })
      );
    })
  ));

}