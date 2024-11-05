import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { catchError, map, concatMap, switchMap, tap, mergeMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { SearchService } from '../services/search.service';
import { Action } from '@ngrx/store';
import { DownloadHistory, Paginated } from '@hcworkspace/vendorweb3d/shared/model';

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
      tap(() => this.searchFacade.clearDownloadsHistory()),
      switchMap((action) =>
        this.fetchDownloadHistoryRecursively(action.pageSize, 1).pipe(
          mergeMap((downloadHistory) => of(SearchActions.loadDownloadHistorySuccess({ downloadHistory }))),
          catchError((error) =>  of(SearchActions.loadDownloadHistoryFailure({ errorMessage: error.message })))
        )
      )
    )
  );

  private fetchDownloadHistoryRecursively(
    pageSize: number,
    currentPage: number,
    accumulatedData?: Paginated<DownloadHistory>
  ): Observable<Paginated<DownloadHistory>> {
    return this.searchService.getDownloadHistory(pageSize, currentPage).pipe(
      switchMap((response: Paginated<DownloadHistory>) => {
        const allData = {
          ...response,
          items: accumulatedData ? [...accumulatedData?.items, ...response.items] : [...response.items],
        };
        if (currentPage >= response.totalPages) {
          return of(allData);
        } else {
          return this.fetchDownloadHistoryRecursively(pageSize, currentPage + 1, allData);
        }
      })
    );
  }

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

  downloadCSV$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.downloadCSV),
      switchMap(() =>
        this.searchService.downloadCSV().pipe(
          map((text) => {
            return SearchActions.downloadCSVSuccess({ text });
          }),
          catchError((error) => of(SearchActions.downloadCSVFailure({ errorMessage: error })))
        )
      )
    )
  );
}
