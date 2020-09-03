import { Injectable } from '@angular/core';
import { of, EMPTY } from 'rxjs';
import { map, catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ContentSearchActions from './content-search.actions';
import { ContentProviderFacade } from './content-provider.facade';
import { ContentSearchFacade } from './content-search.facade';
import { PagedSearchParams } from '../models/search-params';

@Injectable({ providedIn: 'root' })
export class ContentSearchEffects {
  constructor(
    private actions$: Actions<ContentSearchActions.ContentSearchActionsUnion>,
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade
  ) {}

  loadSearchResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.updateSearchTerm, ContentSearchActions.loadFilterSearch, ContentSearchActions.cancelSearch, ),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
      switchMap(([action, selectedContent]) => {
        if (action.type === ContentSearchActions.cancelSearch.type) {
          return EMPTY;
        } else if (selectedContent.searchProvider.paginationMode === 'server') {
          return of(
            ContentSearchActions.loadPagedSearchResults({
              pageNumber: 1,
              pageSize: selectedContent.searchProvider.pageSize
            })
          );
        } else {
          return selectedContent.searchProvider.runSearchQuery({ searchTerm: action.payload }).pipe(
            map(results => {
              return ContentSearchActions.loadSearchResultsSuccess(results);
            }),
            catchError(() => {
              return of(ContentSearchActions.loadSearchResultsFailed());
            })
          );
        }
      })
    )
  );

  loadPagedResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.loadPagedSearchResults, ContentSearchActions.cancelSearch),
      withLatestFrom(
        this.contentProviderFacade.selectedContentProvider$,
        this.contentSearchFacade.searchTerm$,
        this.contentSearchFacade.selectedFilterCategories$
      ),
      switchMap(([action, selectedContent, searchTerm, selectedFilters]) => {
        if (action.type === ContentSearchActions.cancelSearch.type) {
          return EMPTY;
        } else {
          return selectedContent.searchProvider
            .runPagedSearchQuery(<PagedSearchParams>{
              searchTerm: searchTerm,
              pageNumber: action.payload.pageNumber,
              pageSize: action.payload.pageSize,
              filters: selectedFilters
            })
            .pipe(
              map(results => {
                return ContentSearchActions.loadPagedSearchResultsSuccess({
                  pageNumber: action.payload.pageNumber,
                  ...results
                });
              }),
              catchError(() => {
                return of(ContentSearchActions.loadPagedSearchResultsFailed());
              })
            );
        }
      })
    )
  );

  loadFilterCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.loadFilterCategories, ContentSearchActions.cancelSearch),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$, this.contentSearchFacade.filterCategories$),
      switchMap(([action, selectedContent, filterCategories]) => {
        if (action.type === ContentSearchActions.cancelSearch.type || filterCategories.length > 0) {
          return of(ContentSearchActions.updateFilterLoading(false))
        } else {
          return selectedContent.searchProvider.loadFilterCategories().pipe(
            map(results => {
              return ContentSearchActions.loadFilterCategoriesSuccess(<any>results);
            }),
            catchError(() => {
              return of(ContentSearchActions.loadFilterCategoriesFailed());
            })
          );
        }
      })
    )
  );

  filterSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.updatedSelectedFilters),
      withLatestFrom(this.contentSearchFacade.selectedFilterCategories$),
      switchMap(([_, selectedFilters]) => {
        if (selectedFilters.length === 0) {
          return [ContentSearchActions.loadFilterCategories()];
        }
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        if (lastSelectedFilter.hasChildren && lastSelectedFilter.children) {
          return EMPTY;
        }
        if (lastSelectedFilter.hasChildren && !lastSelectedFilter.children) {
          const parentFiltersCount = selectedFilters.findIndex(x => x.id === lastSelectedFilter.id);
          return [
            ContentSearchActions.updateFilterLoading(true),
            ContentSearchActions.loadFilterSubCategories({
              filterId: lastSelectedFilter.id,
              filterKey: lastSelectedFilter.filterKey,
              filterValue: lastSelectedFilter.filterValue,
              parentFilters: selectedFilters.slice(0, parentFiltersCount)
            })
          ];
        }
        else {
          return [ContentSearchActions.loadFilterSearch('')];
        }
      })
    )
  );

  loadFilterSubCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.loadFilterSubCategories, ContentSearchActions.cancelSearch),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
      switchMap(([action, selectedContent]) => {
        if (action.type === ContentSearchActions.cancelSearch.type) {
          return of(ContentSearchActions.updateFilterLoading(false));
        } else {
          return selectedContent.searchProvider
            .loadFilterSubCategories(
              action.payload.filterKey,
              action.payload.filterValue,
              action.payload.parentFilters
            )
            .pipe(
              map(results => {
                return ContentSearchActions.loadFilterSubCategoriesSuccess({
                  parentFilterId: action.payload.filterId,
                  filters: results
                });
              }),
              catchError(() => {
                return of(ContentSearchActions.loadFilterSubCategoriesFailed());
              })
            );
        }
      })
    )
  );
}
