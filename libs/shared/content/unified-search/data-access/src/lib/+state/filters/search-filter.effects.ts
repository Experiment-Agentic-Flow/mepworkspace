import { Injectable } from '@angular/core';
import { merge, of, race } from 'rxjs';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { SearchFilterFacade } from './search-filter.facade';
import { map, catchError, switchMap, withLatestFrom, filter, takeUntil } from 'rxjs/operators';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import * as SearchActions from '../search/search.actions';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import { ScopedEffects } from '../scope/scoped.effects';
import { ScopeService } from '../scope/scope.service';

@Injectable()
export class SearchFilterEffects extends ScopedEffects {
  constructor(
    actions$: Actions,
    scopeService: ScopeService,
    private searchProviderFacade: SearchProviderFacade,
    private searchFilterFacade: SearchFilterFacade
  ) {
    super(actions$, scopeService);
  }

  cancelLoadFilterCategories$ = this.scopeActions$.pipe(
    ofType(SearchProviderActions.searchProviderSelected, SearchActions.searchTermUpdated),
    withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
    filter(([, selectedProvider]) => !selectedProvider.searchAdapter.filterCategoriesSupported),
    map(() => SearchFilterActions.categorySearchCancelled())
  );

  cancelLoadFilterSubCategories$ = this.scopeActions$.pipe(
    ofType(SearchProviderActions.searchProviderSelected, SearchActions.searchTermUpdated),
    withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
    takeUntil(this.unsubscribe),
    map(() =>SearchFilterActions.categorySearchCancelled())
  );

  beginFilterSearch$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(
      ofType(SearchFilterActions.filterCategoriesSelected, SearchFilterActions.filterCategoriesAutoSelected),
      withLatestFrom(
        this.searchProviderFacade.selectedSearchProvider$,
        this.searchFilterFacade.selectedFilterCategories$
      ),
      filter(([, selectedSearchProvider, selectedFilters]) => {
        if (selectedSearchProvider.searchAdapter.categorySearchLevel === 'all' && selectedFilters.length > 0) {
          return true;
        }

        // Only dispatch search action when the selected filter is a leaf node
        const lastSelectedFilter = [...selectedFilters].pop();
        var isLeafFilter = lastSelectedFilter && !lastSelectedFilter.hasChildren;
        return isLeafFilter;
      }),
      map(() => SearchFilterActions.filterSearch())
    )
  );

  autoSelectSingleSubCategory$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(
      ofType(SearchFilterActions.loadFilterSubCategoriesSuccess),
      withLatestFrom(
        this.searchProviderFacade.selectedSearchProvider$,
        this.searchFilterFacade.selectedFilterCategories$
      ),
      filter(([, selectedSearchProvider, selectedFilters]) => {
        if (selectedSearchProvider.searchAdapter.categorySearchLevel == 'all') {
          return false;
        }

        const lastSelectedFilter = [...selectedFilters].pop();
        return lastSelectedFilter.children.length === 1;
      }),
      switchMap(([, _, selectedFilters]) => {
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        return of(
          SearchFilterActions.filterCategoriesAutoSelected({
            selectedFilterIds: [
              ...selectedFilters.map((filter) => filter.id),
              ...lastSelectedFilter.children.map((filter) => filter.id),
            ],
          })
        );
      })
    )
  );

  loadFilterCategories$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(
      ofType(SearchProviderActions.searchProviderSelected),
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$, this.searchFilterFacade.filterCategories$),
      filter(
        ([, selectedProvider, filterCategories]) =>
          selectedProvider.searchAdapter.filterCategoriesSupported && filterCategories.length === 0
      ),
      switchMap(([action, selectedProvider]) => {
        return merge(
          of(SearchFilterActions.loadingFilterCategories({ loading: true })),
          race(
            this.cancelLoadFilterCategories$,
            selectedProvider.searchAdapter.loadFilterCategories(action.scopeId).pipe(
              map((results) => SearchFilterActions.loadFilterCategoriesSuccess({ filters: results })),
              catchError(() => {
                return of(SearchFilterActions.loadFilterCategoriesFailed());
              })
            )
          )
        );
      })
    )
  );

  loadFilterSubcategories$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(
      ofType(SearchFilterActions.filterCategoriesSelected, SearchFilterActions.filterCategoriesAutoSelected),
      withLatestFrom(
        this.searchFilterFacade.selectedFilterCategories$,
        this.searchProviderFacade.selectedSearchProvider$,
        // this.searchFilterFacade.scopeId$
      ),
      filter(([, selectedFilters]) => {
        const lastSelectedFilter = [...selectedFilters].pop();
        return lastSelectedFilter && !lastSelectedFilter.areChildrenLoaded && lastSelectedFilter.hasChildren;
      }),
      switchMap(([, selectedFilters, selectedProvider]) => {
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        const parentFiltersIndex = selectedFilters.findIndex((filter) => filter.id === lastSelectedFilter.id);
        const parentFilters = selectedFilters.slice(0, parentFiltersIndex);
        return merge(
          of(SearchFilterActions.loadingFilterCategories({ loading: true })),
          race(
            this.cancelLoadFilterSubCategories$,
            selectedProvider.searchAdapter
              .loadFilterSubCategories(lastSelectedFilter.filterKey, lastSelectedFilter.filterValue, parentFilters, lastSelectedFilter.scopeId)
              .pipe(
                map((results) => {
                  return SearchFilterActions.loadFilterSubCategoriesSuccess({
                    filters: results,
                    parentFilterId: lastSelectedFilter.id,
                  });
                }),
                catchError(() => {
                  return of(SearchFilterActions.loadFilterSubCategoriesFailed());
                })
              )
          )
        );
      })
    )
  );
}
