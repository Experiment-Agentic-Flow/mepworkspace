import { Injectable } from '@angular/core';
import { of, race } from 'rxjs';
import { map, catchError, switchMap, withLatestFrom, filter, mapTo } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import * as SearchActions from './search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import * as ResultFilterActions from '../result-filter/result-filter.actions';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import { SearchFacade } from './search.facade';
import { PagedSearchParams } from '../../models/search-params';
import { SearchFilterFacade } from '../filters/search-filter.facade';
import { ScopedEffects } from '../scope/scoped.effects';
import { ScopeService } from '../scope/scope.service';
import { ResultFilterFacade } from '../result-filter/result-filter.facade';

@Injectable()
export class SearchEffects extends ScopedEffects {
  constructor(
    actions$: Actions,
    private searchFilterFacade: SearchFilterFacade,
    private searchProviderFacade: SearchProviderFacade,
    private searchFacade: SearchFacade,
    private resultFilterFacade: ResultFilterFacade,
    scopeService: ScopeService
  ) {
    super(actions$, scopeService);
  }

  cancelSearch$ = this.scopeActions$.pipe(
    ofType(
      SearchActions.searchTermUpdated,
      SearchProviderActions.searchProviderSelected,
      SearchActions.clearState,
      SearchFilterActions.filterCategoriesSelected
    ),
    withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
    filter(([action, selectedSearchProvider]) => {
      if (action.type !== SearchActions.searchTermUpdated.type) {
        if (action.type === SearchFilterActions.filterCategoriesSelected.type) {
          return !(selectedSearchProvider.searchAdapter.categorySearchLevel === 'all');
        }

        return true;
      }

      return !action.searchTerm;
    }),
    map(() => SearchActions.searchCancelled())
  );

  pagedSearch$ = this.createScopedEffect(() =>
    this.scopeActions$
      .pipe(
        ofType(
          SearchActions.searchTermUpdated,
          SearchActions.searchResultsPageChanged,
          SearchFilterActions.filterSearch,
          ResultFilterActions.resultFiltersApplied,
          ResultFilterActions.clearSelectedFilter,
          ResultFilterActions.clearFiltersApplied
        ),
        filter((action) => action.type !== SearchActions.searchTermUpdated.type || !!action.searchTerm)
      )
      .pipe(
        withLatestFrom(
          this.searchProviderFacade.selectedSearchProvider$,
          this.searchFacade.searchTerm$,
          this.searchFacade.pageNumber$,
          this.searchFacade.pageSize$
        ),
        withLatestFrom(
          this.searchFilterFacade.selectedFilterCategories$,
          this.resultFilterFacade.selectedFilterCategories$
        ),
        filter(([[, selectedProvider]]) => selectedProvider.searchAdapter.paginationMode === 'server'),
        switchMap(
          ([[, selectedProvider, searchTerm, pageNumber, pageSize], selectedFilters, selectedResultFilters]) => {
            return race(
              this.cancelSearch$,
              selectedProvider.searchAdapter
                .runPagedSearchQuery(<PagedSearchParams>{
                  searchTerm: searchTerm,
                  pageNumber: pageNumber,
                  pageSize: pageSize,
                  filters: selectedFilters,
                  resultFilters: selectedResultFilters,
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
          }
        )
      )
  );

  search$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(
      ofType(
        SearchActions.searchTermUpdated,
        SearchFilterActions.filterSearch,
        ResultFilterActions.resultFiltersApplied,
        ResultFilterActions.clearSelectedFilter,
        ResultFilterActions.clearFiltersApplied
      ),
      filter((action) => action.type !== SearchActions.searchTermUpdated.type || !!action.searchTerm),
      withLatestFrom(
        this.searchProviderFacade.selectedSearchProvider$,
        this.searchFacade.searchTerm$,
        this.searchFilterFacade.selectedFilterCategories$,
        this.resultFilterFacade.selectedFilterCategories$
      ),
      filter(([, selectedProvider]) => selectedProvider.searchAdapter.paginationMode === 'client'),
      switchMap(([, selectedProvider, searchTerm, selectedFilterCategories, selectedResultFilterCategories]) => {
        return race(
          this.cancelSearch$,
          selectedProvider.searchAdapter
            .runSearchQuery({
              searchTerm: searchTerm,
              filters: selectedFilterCategories,
              resultFilters: selectedResultFilterCategories,
            })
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

  loadResultDetails$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(
      ofType(SearchActions.loadResultDetails),
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
      withLatestFrom(this.searchFacade.resultDetails$),
      switchMap(([[action, selectedProvider], resultDetails]) => {
        const details = resultDetails.find((details) => details.id === action.itemId);
        if (details) {
          return of(
            SearchActions.loadResultDetailsSuccess({ itemId: action.itemId, result: details.items })
          );
        }
        return selectedProvider.searchAdapter
          .loadResultDetails(action.itemId)
          .pipe(
            map((result) => SearchActions.loadResultDetailsSuccess({ itemId: action.itemId, result })),
            catchError(() => of(SearchActions.loadResultDetailsFailed({ itemId: action.itemId })))
          );
      })
    )
  );
}
