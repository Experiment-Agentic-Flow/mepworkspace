import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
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
    private toastService: ToastService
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
            //TODO: translate
            this.toastService.success(
              'Auto Count initiated, results can be found in the side panel when the search is complete'
            );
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
