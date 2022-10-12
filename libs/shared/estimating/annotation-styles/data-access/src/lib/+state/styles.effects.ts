import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as StylesActions from './styles.actions';
import { StylesActionTypes } from './styles.actions';
import { map, catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { StylesService } from '../services/styles.service';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { StylesFacade } from './styles.facade';

@Injectable()
export class StylesEffects {
  constructor(private actions$: Actions, private stylesService: StylesService, private stylesFacade: StylesFacade) {}

  loadStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.loadStyles),
      switchMap(() => {
        return this.stylesService.getStyles().pipe(
          map((data) => {
            return StylesActions.loadStylesSuccess({ payload: data });
          }),
          catchError((_) => {
            return of(StylesActions.loadStylesError());
          })
        );
      })
    )
  );

  createStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createStyle),
      switchMap((payload) => {
        return this.stylesService.createStyle(payload.style).pipe(
          map((style: Style) => {
            return StylesActions.createStyleSuccess({ style });
          }),
          catchError(() => {
            return of(StylesActions.createStyleError());
          })
        );
      })
    )
  );

  createStyleForNewLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createStyleForNewLayer),
      switchMap((payload) => {
        return this.stylesService.createStyle(payload.style).pipe(
          map((style: Style) => {
            return StylesActions.createStyleForNewLayerSuccess({
              style,
              layerId: payload.layerId,
              layerName: payload.layerName,
            });
          }),
          catchError(() => {
            return of(StylesActions.createStyleForNewLayerError());
          })
        );
      })
    )
  );

  editStyle$ = createEffect(() =>
    this.actions$.pipe(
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
    )
  );

  deleteStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.deleteStyle),
      withLatestFrom(this.stylesFacade.selectedStyleId$),
      switchMap(([_, selectedStyleId]) => {
        return this.stylesService.deleteStyle(selectedStyleId).pipe(
          map((isStyleDeleted: boolean) => {
            if (isStyleDeleted) {
              return StylesActions.deleteStyleSuccess({ styleId: selectedStyleId });
            } else {
              return StylesActions.deleteStyleError();
            }
          }),
          catchError(() => of(StylesActions.deleteStyleError()))
        );
      })
    )
  );
}
