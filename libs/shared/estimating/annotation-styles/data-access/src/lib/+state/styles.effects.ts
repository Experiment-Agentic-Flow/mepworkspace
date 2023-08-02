import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect, OnInitEffects } from '@ngrx/effects';
import * as StylesActions from './styles.actions';
import { StylesActionTypes } from './styles.actions';
import { map, catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { StylesService } from '../services/styles.service';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { StylesFacade } from './styles.facade';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { Action } from '@ngrx/store';

@Injectable()
export class StylesEffects implements OnInitEffects {
  constructor(private actions$: Actions, private stylesService: StylesService, private stylesFacade: StylesFacade) {}

  ngrxOnInitEffects(): Action {
    return { type: StylesActionTypes.stylesEffectsInit };
  }

  loadCompanyStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.loadCompanyStyles),
      switchMap(() => {
        return this.stylesService.getCompanyStyles().pipe(
          map((data) => {
            return StylesActions.loadCompanyStylesSuccess({ payload: data });
          }),
          catchError((_) => {
            return of(StylesActions.loadCompanyStylesError());
          })
        );
      })
    )
  );

  loadJobStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.loadJobStyles),
      switchMap((action: any) => {
        return this.stylesService.getJobStyles(action.jobId).pipe(
          map((data: Style[]) => {
            return StylesActions.loadJobStylesSuccess({ payload: data, jobId: action.jobId, industry: action.industry });
          }),
          catchError((_) => {
            return of(StylesActions.loadJobStylesError());
          })
        );
      })
    )
  );

  copyCompanyStylesToJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.copyCompanyStylesToJob),
      switchMap((action: any) => {
        return this.stylesService.copyCompanyStylesToJob(action.jobId, action.industry).pipe(
          retryRequestWithIncrementalDelay(3, 300),
          map((data: any) => {
            return StylesActions.copyCompanyStylesToJobSuccess({ stylesMap: data.stylesMap, styles: data.styles });
          }),
          catchError((_) => {
            return of(StylesActions.copyCompanyStylesToJobFailure());
          })
        );
      })
    )
  );

  createCompanyStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createCompanyStyle),
      switchMap((payload) => {
        return this.stylesService.createStyle(payload.style).pipe(
          map((style: Style) => {
            return StylesActions.createCompanyStyleSuccess({ style });
          }),
          catchError(() => {
            return of(StylesActions.createCompanyStyleError());
          })
        );
      })
    )
  );

  createJobStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createJobStyle),
      switchMap((payload) => {
        return this.stylesService.createStyle(payload.style).pipe(
          map((style: Style) => {
            return StylesActions.createJobStyleSuccess({ style });
          }),
          catchError(() => {
            return of(StylesActions.createJobStyleError());
          })
        );
      })
    )
  );

  createCompanyStyleForNewLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createCompanyStyleForNewLayer),
      switchMap((payload) => {
        return this.stylesService.createStyle(payload.style).pipe(
          map((style: Style) => {
            return StylesActions.createCompanyStyleForNewLayerSuccess({
              style,
              layerId: payload.layerId,
              layerName: payload.layerName,
            });
          }),
          catchError(() => {
            return of(StylesActions.createCompanyStyleForNewLayerError());
          })
        );
      })
    )
  );

  createJobStyleForNewLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createJobStyleForNewLayer),
      switchMap((payload) => {
        return this.stylesService.createStyle(payload.style).pipe(
          map((style: Style) => {
            return StylesActions.createJobStyleForNewLayerSuccess({
              style,
              layerId: payload.layerId,
              layerName: payload.layerName,
            });
          }),
          catchError(() => {
            return of(StylesActions.createJobStyleForNewLayerError());
          })
        );
      })
    )
  );

  editCompanyStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.editCompanyStyle),
      switchMap((action) => {
        return this.stylesService.updateStyle(action.style).pipe(
          map((isSucceed: boolean) => {
            if (isSucceed) {
              return StylesActions.editCompanyStyleSuccess({ style: action.style });
            } else {
              return StylesActions.editCompanyStyleError();
            }
          }),
          catchError(() => {
            return of(StylesActions.editCompanyStyleError());
          })
        );
      })
    )
  );

  editJobStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.editJobStyle),
      switchMap((action) => {
        return this.stylesService.updateStyle(action.style).pipe(
          map((isSucceed: boolean) => {
            if (isSucceed) {
              return StylesActions.editJobStyleSuccess({ style: action.style });
            } else {
              return StylesActions.editJobStyleError();
            }
          }),
          catchError(() => {
            return of(StylesActions.editJobStyleError());
          })
        );
      })
    )
  );

  deleteCompanyStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.deleteCompanyStyle),
      withLatestFrom(this.stylesFacade.selectedStyleId$),
      switchMap(([_, selectedStyleId]) => {
        return this.stylesService.deleteStyle(selectedStyleId).pipe(
          map((isStyleDeleted: boolean) => {
            if (isStyleDeleted) {
              return StylesActions.deleteCompanyStyleSuccess({ styleId: selectedStyleId });
            } else {
              return StylesActions.deleteCompanyStyleError();
            }
          }),
          catchError(() => of(StylesActions.deleteCompanyStyleError()))
        );
      })
    )
  );

  deleteJobStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.deleteJobStyle),
      withLatestFrom(this.stylesFacade.selectedStyleId$),
      switchMap(([_, selectedStyleId]) => {
        return this.stylesService.deleteStyle(selectedStyleId).pipe(
          map((isStyleDeleted: boolean) => {
            if (isStyleDeleted) {
              return StylesActions.deleteJobStyleSuccess({ styleId: selectedStyleId });
            } else {
              return StylesActions.deleteJobStyleError();
            }
          }),
          catchError(() => of(StylesActions.deleteJobStyleError()))
        );
      })
    )
  );

  addCompanyStylesToJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.addCompanyStylesToJob),
      switchMap((action: any) => {
        return this.stylesService.addCompanyStylesToJob(action.styleIds, action.jobId).pipe(
          map((data: Style[]) => {
            return StylesActions.addCompanyStylesToJobSuccess({ styles: data });
          }),
          catchError((_) => {
            return of(StylesActions.addCompanyStylesToJobError());
          })
        );
      })
    )
  );
}
