import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map } from 'rxjs/operators';
import { AutocountService } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';

@Injectable()
export class AutocountEffects {
  constructor(
    private actions$: Actions,
    private autocountService: AutocountService,
    private toastService: ToastService,
    private translocoService: TranslocoService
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
            const message = this.translocoService.translate('autoCount.createSearchSuccess');
            this.toastService.success(message);

            return AutocountActions.loadSearches(drawingUrl);
          }),
          catchError((error) => {
            //TODO: CREATE failure
            return of(AutocountActions.loadSearchesFailure({ error }));
          })
        );
      })
    )
  );
}
