import { Injectable } from '@angular/core';
import { merge, of, race } from 'rxjs';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { SearchFilterFacade } from './search-filter.facade';
import { map, catchError, switchMap, withLatestFrom, mapTo, filter } from 'rxjs/operators';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import * as SearchActions from '../search/search.actions';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

@Injectable({ providedIn: 'root' })
export class SearchFilterEffects {
  constructor(
    private actions$: Actions,
    private searchProviderFacade: SearchProviderFacade,
    private searchFilterFacade: SearchFilterFacade
  ) {}

  cancelLoadFilterCategories$ = this.actions$.pipe(
    ofType(SearchProviderActions.searchProviderSelected),
    withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
    filter(([,selectedProvider]) => !selectedProvider.searchAdapter.filterCategoriesSupported),
    mapTo(SearchActions.cancelSearch())
  );

  cancelLoadFilterSubCategories$ = this.actions$.pipe(
    ofType(SearchProviderActions.searchProviderSelected),
    withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
    mapTo(SearchActions.cancelSearch())
  );

  beginFilterSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchFilterActions.filterCategoriesSelected, SearchFilterActions.filterCategoriesAutoSelected),
      withLatestFrom(this.searchFilterFacade.selectedFilterCategories$),
      filter(([, selectedFilters]) => {
        const lastSelectedFilter = [...selectedFilters].pop();
        return lastSelectedFilter && !lastSelectedFilter.hasChildren;
      }),
      mapTo(SearchFilterActions.filterSearch())
    )
  );

  autoSelectSingleSubCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchFilterActions.loadFilterSubCategoriesSuccess),
      withLatestFrom(this.searchFilterFacade.selectedFilterCategories$),
      filter(([, selectedFilters]) => {
        const lastSelectedFilter = [...selectedFilters].pop();
        return lastSelectedFilter.children.length === 1;
      }),
      switchMap(([, selectedFilters]) => {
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

  loadFilterCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchProviderActions.searchProviderSelected),
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$, this.searchFilterFacade.filterCategories$),
      filter(
        ([, selectedProvider, filterCategories]) =>
          selectedProvider.searchAdapter.filterCategoriesSupported && filterCategories.length === 0
      ),
      switchMap(([, selectedProvider]) => {
        return merge(
          of(SearchFilterActions.loadingFilterCategories({ loading: true })),
          race(
            this.cancelLoadFilterCategories$,
            selectedProvider.searchAdapter.loadFilterCategories().pipe(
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

  loadFilterSubcategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchFilterActions.filterCategoriesSelected, SearchFilterActions.filterCategoriesAutoSelected),
      withLatestFrom(
        this.searchFilterFacade.selectedFilterCategories$,
        this.searchProviderFacade.selectedSearchProvider$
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
              .loadFilterSubCategories(lastSelectedFilter.filterKey, lastSelectedFilter.filterValue, parentFilters)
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
