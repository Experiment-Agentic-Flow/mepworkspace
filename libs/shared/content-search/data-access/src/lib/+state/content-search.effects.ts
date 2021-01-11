import { Injectable } from '@angular/core';
import { of, EMPTY } from 'rxjs';
import { map, catchError, switchMap, withLatestFrom, mergeMap } from 'rxjs/operators';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ContentSearchActions from './content-search.actions';
import { ContentProviderFacade } from './content-provider.facade';
import { ContentSearchFacade } from './content-search.facade';
import { PagedSearchParams } from '../models/search-params';
import { SearchFilterCategory } from '../models/search-filter-category';
import { ContentProvider } from '../models/content-provider';

@Injectable({ providedIn: 'root' })
export class ContentSearchEffects {
  constructor(
    private actions$: Actions<ContentSearchActions.ContentSearchActionsUnion>,
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade
  ) { }

  selectContentProvider$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.selectContentProvider),
      withLatestFrom(
        this.contentSearchFacade.filterCategories$,
        this.contentSearchFacade.isLoadingfilters$),
      mergeMap(() => of(ContentSearchActions.loadFilterCategories()))
  ));


  loadSearchResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ContentSearchActions.updateSearchTerm,
        ContentSearchActions.cancelSearch,
        ContentSearchActions.clearState
      ),
      withLatestFrom(
        this.contentProviderFacade.selectedContentProvider$,
        this.contentSearchFacade.pageSize$,
        this.contentSearchFacade.selectedFilterCategories$),
      switchMap(([action, selectedContent, pageSize, filterCategories]) => {
        if (action.type === ContentSearchActions.cancelSearch.type
          || action.type === ContentSearchActions.clearState.type) {
          return EMPTY;
        } else if (selectedContent.searchProvider.paginationMode === 'server') {
          return of(
            ContentSearchActions.loadPagedSearchResults({
              pageNumber: 1,
              pageSize: pageSize
            })
          );
        } else {
          return this.runSearchQuery(selectedContent,action.payload,filterCategories || []);
        }
      })
    )
  );


  private runSearchQuery(contentProvider: ContentProvider, searchTerm: string, searchFilters: SearchFilterCategory[] = []){
    return contentProvider.searchProvider.runSearchQuery({
      searchTerm: searchTerm,
      filters: searchFilters
    }).pipe(
      map(results => {
        return ContentSearchActions.loadSearchResultsSuccess(results.data);
      }),
      catchError(() => {
        return of(ContentSearchActions.loadSearchResultsFailed());
      })
    );
  }

  loadFilterSearchResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ContentSearchActions.loadFilterSearch,
        ContentSearchActions.cancelSearch,
        ContentSearchActions.clearState
      ),
      withLatestFrom(
        this.contentProviderFacade.selectedContentProvider$,
        this.contentSearchFacade.pageSize$,
        this.contentSearchFacade.searchTerm$
       ),
      switchMap(([action, selectedContent, pageSize,searchTerm]) => {
        if (action.type === ContentSearchActions.cancelSearch.type
          || action.type === ContentSearchActions.clearState.type) {
          return EMPTY;
        } else if (selectedContent.searchProvider.paginationMode === 'server') {
          return of(
            ContentSearchActions.loadPagedSearchResults({
              pageNumber: 1,
              pageSize: pageSize
            })
          );
        } else {
          return this.runSearchQuery(selectedContent,searchTerm, action.payload.searchFilters);
        }
      })
    )
  );


  loadPagedResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.loadPagedSearchResults, ContentSearchActions.cancelSearch, ContentSearchActions.clearState),
      withLatestFrom(
        this.contentProviderFacade.selectedContentProvider$,
        this.contentSearchFacade.searchTerm$,
        this.contentSearchFacade.selectedFilterCategories$
      ),
      switchMap(([action, selectedContent, searchTerm, selectedFilters]) => {
        if (action.type === ContentSearchActions.cancelSearch.type ||
          action.type === ContentSearchActions.clearState.type) {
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
      ofType(ContentSearchActions.loadFilterCategories, ContentSearchActions.cancelSearch, ContentSearchActions.clearState),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$, this.contentSearchFacade.filterCategories$),
      mergeMap(([action, selectedContent, filterCategories]) => {
        if (action.type === ContentSearchActions.cancelSearch.type ||
          action.type === ContentSearchActions.clearState.type) {
          return of(ContentSearchActions.updateFilterLoading(false));
        } else if (filterCategories.length > 0) {
          return of(
            ContentSearchActions.updateFilterLoading(false),
            ContentSearchActions.updatedSelectedFilters(
              filterCategories.filter(category => category.expanded).map(category => category.id)
            )
          );
        } else {

          //NOTE: selectedContent.searchProvider.loadFilterCategories() - causes a console error because loadFilterCategories() isn't defined for TradeService content provider
          return typeof selectedContent.searchProvider.loadFilterCategories === 'function' //call only if the function exists on the search provider
            ? selectedContent.searchProvider.loadFilterCategories().pipe(
              mergeMap(results => {
            return [
              ContentSearchActions.loadFilterCategoriesSuccess(<any>results),
              ContentSearchActions.updatedSelectedFilters(
                results.filter(category => category.expanded).map(category => category.id)
              )
            ];
          }),
              catchError(() => {
                return of(ContentSearchActions.loadFilterCategoriesFailed());
              }))
            : EMPTY;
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
          return [ContentSearchActions.cancelLoadFilterSubCategories()];
        }
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        if (lastSelectedFilter.hasChildren && lastSelectedFilter.children) {
          return [ContentSearchActions.cancelLoadFilterSubCategories()];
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
        } else {
          return [ContentSearchActions.loadFilterSearch({searchTerm: '', searchFilters:selectedFilters})];
        }
      })
    )
  );

  loadFilterSubCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ContentSearchActions.loadFilterSubCategories,
        ContentSearchActions.cancelSearch,
        ContentSearchActions.clearState,
        ContentSearchActions.updateSearchTerm,
        ContentSearchActions.cancelLoadFilterSubCategories
      ),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
      switchMap(([action, selectedContent]) => {
        if (
          action.type === ContentSearchActions.cancelSearch.type ||
          action.type === ContentSearchActions.clearState.type ||
          action.type === ContentSearchActions.updateSearchTerm.type ||
          action.type === ContentSearchActions.cancelLoadFilterSubCategories.type
        ) {
          return of(ContentSearchActions.updateFilterLoading(false));
        } else {
          return selectedContent.searchProvider
            .loadFilterSubCategories(action.payload.filterKey, action.payload.filterValue, action.payload.parentFilters)
            .pipe(
              map(results => {
                return ContentSearchActions.loadFilterSubCategoriesSuccess({
                  filters: results,
                  parentFilterId: action.payload.filterId
                });
              }),
              catchError(() => {
                return of(ContentSearchActions.loadFilterSubCategoriesFailed());
              })
            )
        };
      })
    )
  );

  loadFilterSubCategoriesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentSearchActions.loadFilterSubCategoriesSuccess),
      withLatestFrom(this.contentSearchFacade.selectedFilterCategories$),
      switchMap(([_, selectedFilters]) => {
        if (selectedFilters.length === 0) {
          return EMPTY;
        }

        // Auto-select single child
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        if (lastSelectedFilter.hasChildren && lastSelectedFilter.children && lastSelectedFilter.children.length === 1) {
          const selectedIds = selectedFilters.map(sfc => sfc.id);
          selectedIds.push(lastSelectedFilter.children[0].id);
          return [ContentSearchActions.updatedSelectedFilters(selectedIds)];
        }
        return EMPTY;
      })
    )
  );
}
