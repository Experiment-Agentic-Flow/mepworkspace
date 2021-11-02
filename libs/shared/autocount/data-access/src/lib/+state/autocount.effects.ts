import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, concatMap } from 'rxjs/operators';
import * as AutocountActions from './autocount.actions';
import { AutocountService } from '../services/autocount.service';
import { ToastService } from '@hcworkspace/utils-common';

@Injectable()
export class AutocountEffects {
  constructor(
    private actions$: Actions,
    private autocountService: AutocountService,
    private toastService: ToastService
  ) {}

  loadSearches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.loadSearchResults),
      concatMap((action) => {
        const drawingUrl = action.drawingUrl;
        return this.autocountService.getPatternResults(drawingUrl).pipe(
          map((result) => {
            return AutocountActions.loadAutocountSuccess({
              drawingUrl,
              searchResults: result.data,
            });
          }),
          catchError((err) => {
            return of(AutocountActions.loadAutocountFailure(err));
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
          map((result) => {
            //TODO: translate
            this.toastService.success(
              'Auto Count initiated, results can be found in the side panel when the search is complete'
            );
            return AutocountActions.loadSearchResults(drawingUrl);
          }),
          catchError((err) => {
            //TODO: CREATE failure
            return of(AutocountActions.loadAutocountFailure(err));
          })
        );
      })
    )
  );
}
