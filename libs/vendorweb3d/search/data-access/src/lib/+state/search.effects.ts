import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { catchError, map, concatMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SearchService } from '../services/search.service';
import { Action, Store } from '@ngrx/store';
import { initialState, Vendorweb3dSearchState } from './search.reducer';
import { getSearchState } from './search.selectors';
import { StateRestoreService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable()
export class Vendorweb3dSearchEffects {
  constructor(
    protected actions$: Actions,
    protected searchFacade: Vendorweb3dSearchFacade,
    protected searchService: SearchService,
    protected stateRestoreService: StateRestoreService,
    private readonly store: Store<{ search: Vendorweb3dSearchState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: SearchActions.searchEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.searchEffectsInit),
      withLatestFrom(this.store.select(getSearchState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return SearchActions.updateSearchState({ restoredState });
      })
    )
  );

  loadTreeData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadTreeData),
      switchMap((action) =>
        this.searchService.getTree(action.isBasicTreeStructure).pipe(
          map((nodes) => SearchActions.loadTreeDataSuccess({ nodes })),
          catchError((error) => of(SearchActions.loadTreeDataFailure({ errorMessage: error })))
        )
      )
    )
  );

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadProducts),
      concatMap((action) => {
        return this.searchService.getItems(action.searchWords, action.pageSize, action.pageNumber, action.filters).pipe(
          map((response) => {
            return SearchActions.loadProductsSuccess({
              products: response,
              mode: action.mode,
              filters: response?.facets,
            });
          }),
          catchError((error) => {
            return of(
              SearchActions.loadProductsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadProductSuggestions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadProductSuggestions),
      concatMap((action) =>
        this.searchService.getItems(action.searchWords, 10, 1, action.filters).pipe(
          map((response) =>
            SearchActions.loadProductSuggestionsSuccess({
              suggestions: response.items ?? [],
            })
          ),
          catchError((error) => {
            return of(
              SearchActions.loadProductSuggestionsFailure({
                errorMessage: error,
              })
            );
          })
        )
      )
    )
  );
}
