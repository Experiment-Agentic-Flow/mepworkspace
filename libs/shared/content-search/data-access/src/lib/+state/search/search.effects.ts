import { Injectable } from '@angular/core';
import { of, race } from 'rxjs';
import { map, catchError, switchMap, withLatestFrom, filter, mapTo, tap } from 'rxjs/operators';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as SearchActions from './search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import { SearchFacade } from './search.facade';
import { PagedSearchParams } from '../../models/search-params';
import { SearchFilterFacade } from '../filters/search-filter.facade';

@Injectable({ providedIn: 'root' })
export class SearchEffects {
  constructor(
    private actions$: Actions,
    private searchFilterFacade: SearchFilterFacade,
    private searchProviderFacade: SearchProviderFacade,
    private searchFacade: SearchFacade
  ) {}

  cancelSearch$ = this.actions$.pipe(
    ofType(SearchActions.searchTermUpdated, SearchProviderActions.searchProviderSelected, SearchActions.clearState),
    filter((action) => action.type !== SearchActions.searchTermUpdated.type || !action.searchTerm),
    mapTo(SearchActions.cancelSearch())
  );

  pagedSearch$ = createEffect(() =>
    this.actions$
      .pipe(
        ofType(
          SearchActions.searchTermUpdated,
          SearchActions.searchResultsPageChanged,
          SearchFilterActions.filterSearch
        ),
        filter((action) => action.type !== SearchActions.searchTermUpdated.type || !!action.searchTerm)
      )
      .pipe(
        withLatestFrom(
          this.searchProviderFacade.selectedSearchProvider$,
          this.searchFacade.searchTerm$,
          this.searchFacade.pageNumber$,
          this.searchFacade.pageSize$,
          this.searchFilterFacade.selectedFilterCategories$
        ),
        filter(([, selectedProvider]) => selectedProvider.searchAdapter.paginationMode === 'server'),
        switchMap(([, selectedProvider, searchTerm, pageNumber, pageSize, selectedFilters]) => {
          return race(
            this.cancelSearch$,
            selectedProvider.searchAdapter
              .runPagedSearchQuery(<PagedSearchParams>{
                searchTerm: searchTerm,
                pageNumber: pageNumber,
                pageSize: pageSize,
                filters: selectedFilters,
              })
              .pipe(
                map((results) => {
                  return SearchActions.loadPagedSearchResultsSuccess({
                    pageNumber: pageNumber,
                    results: [...results.data],
                    totalCount: results.totalCount,
                  });
                }),
                catchError(() => {
                  return of(SearchActions.loadPagedSearchResultsFailed());
                })
              )
          );
        })
      )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.searchTermUpdated, SearchFilterActions.filterSearch),
      filter((action) => action.type !== SearchActions.searchTermUpdated.type || !!action.searchTerm),
      withLatestFrom(
        this.searchProviderFacade.selectedSearchProvider$,
        this.searchFacade.searchTerm$,
        this.searchFilterFacade.selectedFilterCategories$
      ),
      filter(([, selectedProvider]) => selectedProvider.searchAdapter.paginationMode === 'client'),
      switchMap(([, selectedProvider, searchTerm, selectedFilterCategories]) => {
        return race(
          this.cancelSearch$,
          selectedProvider.searchAdapter
            .runSearchQuery({ searchTerm: searchTerm, filters: selectedFilterCategories })
            .pipe(
              map((results) => {
                return SearchActions.loadSearchResultsSuccess({ results: results.data });
              }),
              catchError(() => {
                return of(SearchActions.loadSearchResultsFailed());
              })
            )
        );
      })
    )
  );
}
