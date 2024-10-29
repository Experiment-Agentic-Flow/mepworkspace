import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { catchError, map, concatMap, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { SearchService } from '../services/search.service';
import { Action } from '@ngrx/store';

@Injectable()
export class Vendorweb3dSearchEffects {
  constructor(
    protected actions$: Actions,
    protected searchFacade: Vendorweb3dSearchFacade,
    protected searchService: SearchService
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: SearchActions.projectsEffectsInit.type };
  }

  loadTreeData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadTreeData),
      switchMap(() =>
        this.searchService.getTree().pipe(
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
            return SearchActions.loadProductsSuccess({ products: response, mode: action.mode });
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

  loadFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadFiltersData),
      switchMap(() =>
        this.searchService.getFilters().pipe(
          map((filters) => SearchActions.loadFiltersDataSuccess({ filters })),
          catchError((error) => of(SearchActions.loadFiltersDataFailure({ errorMessage: error })))
        )
      )
    )
  );

  loadDownloadHistory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadDownloadHistory),
      switchMap((action) =>
        this.searchService.getDownloadHistory(action.pageSize, action.pageNumber).pipe(
          map((downloadHistory) => SearchActions.loadDownloadHistorySuccess({ downloadHistory })),
          catchError((error) => of(SearchActions.loadDownloadHistoryFailure({ errorMessage: error })))
        )
      )
    )
  );

  downloadFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.downloadFiles),
      switchMap((action) =>
        this.searchService
          .downloadFiles(action.params)
          .pipe(map((downloadFiles) => SearchActions.downloadFilesSuccess({ downloadFiles })))
      )
    )
  );
}
