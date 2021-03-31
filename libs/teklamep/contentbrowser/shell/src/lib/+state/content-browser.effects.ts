import { EMPTY, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { ContentBrowserFacade } from './content-browser.facade';
import * as contentBrowserActions from './content-browser.actions';

@Injectable({ providedIn: 'root' })
export class ContentBrowserEffects {
  constructor(private actions$: Actions, private contentBrowserFacade: ContentBrowserFacade) {}

  // filterSelection$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(contentBrowserActions.updateSelectedFilters),
  //     withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$),
  //     switchMap(([_, selectedFilters]) => {
  //       if (selectedFilters.length === 0) {
  //         return [contentBrowserActions.cancelLoadFilterSubCategories()];
  //       }
  //       const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
  //       if (lastSelectedFilter.hasChildren && lastSelectedFilter.children) {
  //         return [contentBrowserActions.cancelLoadFilterSubCategories()];
  //       }
  //       if (lastSelectedFilter.hasChildren && !lastSelectedFilter.children) {
  //         const parentFiltersCount = selectedFilters.findIndex((x) => x.id === lastSelectedFilter.id);
  //         return [
  //           contentBrowserActions.updateFilterLoading({ loadingState: true }),
  //           contentBrowserActions.loadFilterSubCategories({
  //             filterId: lastSelectedFilter.id,
  //             filterKey: lastSelectedFilter.filterKey,
  //             filterValue: lastSelectedFilter.filterValue,
  //             parentFilters: selectedFilters.slice(0, parentFiltersCount),
  //           }),
  //         ];
  //       } else {
  //         return [contentBrowserActions.loadFilterSearch({ searchTerm: '', searchFilters: selectedFilters })];
  //       }
  //     })
  //   )
  // );

  loadFilterSubCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.cancelLoadFilterSubCategories),
      switchMap(() => of(contentBrowserActions.updateFilterLoading({ loadingState: false })))
    )
  );

  loadFilterSubCategoriesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadFilterSubCategoriesSuccess),
      withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$),
      switchMap(([_, selectedFilters]) => {
        if (selectedFilters.length === 0) {
          return EMPTY;
        }

        // Auto-select single child
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        if (lastSelectedFilter.hasChildren && lastSelectedFilter.children && lastSelectedFilter.children.length === 1) {
          const selectedIds = selectedFilters.map((sfc) => sfc.id);
          selectedIds.push(lastSelectedFilter.children[0].id);
          return [contentBrowserActions.updateSelectedFilters({ selection: selectedIds })];
        }
        return EMPTY;
      })
    )
  );
}
