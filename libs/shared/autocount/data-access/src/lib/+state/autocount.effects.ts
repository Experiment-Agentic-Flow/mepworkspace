import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { AutocountService } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';
import { AutocountFacade } from './autocount.facade';

@Injectable()
export class AutocountEffects {
  constructor(
    private actions$: Actions,
    private autocountService: AutocountService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private autoCountFacade: AutocountFacade
  ) {}

  loadSearches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.loadSearches),
      concatMap((action) => {
        const drawingUrl = action.drawingUrl;
        return this.autocountService.getPatternResults(drawingUrl).pipe(
          map((result) => {
            return AutocountActions.loadSearchesSuccess({
              drawingUrl,
              searchResults: result.data,
            });
          }),
          catchError((error) => {
            return of(AutocountActions.loadSearchesFailure({ error }));
          })
        );
      })
    )
  );

  createSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.createPatternSearch),
      concatMap((action) => {
        const drawingUrl = action.template.url;
        return this.autocountService.createPatternSearch(action.template).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCountFeature.autoCount.createSearchSuccess');
            this.toastService.success(message);

            return AutocountActions.loadSearches(drawingUrl);
          }),
          catchError((error) => {
            return of(AutocountActions.createPatternSearchFailure({ error }));
          })
        );
      })
    )
  );

  deleteSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSearch),
      concatMap((action) => {
        const searchId = action.searchId;
        return this.autocountService.deletePatternSearchResult(searchId).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCountFeature.autoCount.deleteSearchSuccess');
            this.toastService.success(message);
            return AutocountActions.deletePatternSearchSuccess(searchId);
          }),
          catchError((error) => {
            return of(AutocountActions.deletePatternSearchFailure({ searchId, error }));
          })
        );
      })
    )
  );

  deleteSearchFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSearchFailure),
      withLatestFrom(this.autoCountFacade.activeDrawingUrl$),
      map(([_, activeDrawingUrl]) => {
        const message = this.translocoService.translate('autoCountFeature.autoCount.deleteSearchFailed');
        this.toastService.error(message);

        return AutocountActions.loadSearches(activeDrawingUrl);
      })
    )
  );
}
