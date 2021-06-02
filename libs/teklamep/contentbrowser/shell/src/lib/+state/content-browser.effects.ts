/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { combineLatest, EMPTY, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { ContentBrowserFacade } from './content-browser.facade';
import * as contentBrowserActions from './content-browser.actions';
import { ContentDataService, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

@Injectable({ providedIn: 'root' })
export class ContentBrowserEffects {
  constructor(
    private contentDataService: ContentDataService,
    private actions$: Actions,
    private contentBrowserFacade: ContentBrowserFacade
  ) {}

  // filterSelection$ = createEffect(() =>
  // this.actions$.pipe(
  //   ofType(contentBrowserActions.updateSelectedFilters),
  //   withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$),
  //   switchMap(([_, selectedFilters]) => {
  //     const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
  //     if (lastSelectedFilter.hasChildren && !lastSelectedFilter.children) {
  //       const parentFiltersCount = selectedFilters.findIndex(x => x.id === lastSelectedFilter.id);
  //       return [
  //         contentBrowserActions.updateFilterLoading({ loadingState: false }),
  //         contentBrowserActions.loadFilterSubCategories({
  //           filterId: lastSelectedFilter.id,
  //           filterKey: lastSelectedFilter.filterKey,
  //           filterValue: lastSelectedFilter.filterValue,
  //           parentFilters: selectedFilters.slice(0, parentFiltersCount)
  //         })
  //       ];
  //     }
  //   })
  // ));

  loadFilterCategoriesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadFilterCategoriesSuccess),
      switchMap(async () => contentBrowserActions.updateFilterLoading({ loadingState: false }))
    )
  );

  loadFilterCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$),
      switchMap(async ([_, selectedFilters]) => {
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        if (lastSelectedFilter.hasChildren && lastSelectedFilter.children && lastSelectedFilter.children.length !== 0) {
          return contentBrowserActions.updateFilterLoading({ loadingState: false });
        }
        return contentBrowserActions.updateFilterLoading({ loadingState: true });
      })
    )
  );

  loadManufacturersAndCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadManufacturersAndCategories),
      switchMap(async () => {
        const initialData = await this.contentDataService.getInitialData();
        return contentBrowserActions.loadFilterCategoriesSuccess({
          selectionElementChildren: initialData,
        });
      })
    )
  );

  loadDataByLevel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$, this.contentBrowserFacade.filterCategories$),
      switchMap(async ([action, selectedFilters, filterCategories]) => {
        const headingsList = this.findHeadingById(action.selection, filterCategories);

        if (headingsList.length === 2) {
          const children = await this.contentDataService.getManufacturerOrCategoryFilteredList(headingsList);
          return contentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: children });
        }
        if (headingsList.length === 3) {
          const children = await this.contentDataService.getComponentGroupFilteredList(headingsList);
          return contentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: children });
        }
        if (headingsList.length === 4) {
          const children = await this.contentDataService.getProductClassFilteredList(headingsList);
          return contentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: children });
        }
        if (headingsList.length === 5) {
          const selectedProduct = selectedFilters[selectedFilters.length - 1];
          //send to detail page
        }
        return contentBrowserActions.loadFilterCategoriesSuccess({
          selectionElementChildren: selectedFilters[selectedFilters.length - 1].children,
        });
      })
    )
  );

  changeSelectedLevel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.filterCategories$),
      switchMap(async ([action, filterCategories]) => {
        const headingsList = this.findHeadingById(action.selection, filterCategories);
        const lastItemSelected = headingsList[headingsList.length - 1];

        if (headingsList.length === 2) {
          return headingsList[0] === this.contentDataService.category
            ? contentBrowserActions.changeSelectedCategory({ selected: lastItemSelected })
            : contentBrowserActions.changeSelectedManufacturer({ selected: [lastItemSelected] });
        }
        if (headingsList.length === 3) {
          return contentBrowserActions.changeSelectedComponentGroup({ selected: lastItemSelected });
        }
        if (headingsList.length === 4) {
          return contentBrowserActions.changeSelectedProductClass({ selected: lastItemSelected });
        }
        if (headingsList.length === 5) {
          return contentBrowserActions.changeSelectedProductType({ selected: lastItemSelected });
        }
        return contentBrowserActions.changeSelectedManufacturerOrCategory();
      })
    )
  );

  resetDetailsFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.changeSelectedProductType),
      switchMap((_) => of(contentBrowserActions.resetDetailsFilters()))
    )
  );

  findHeadingById(ids: string[], filterCategories: SearchFilterCategory[]) {
    const headingsList: string[] = [];
    let context = filterCategories;
    while (ids.length > 0) {
      const item = context.find((child) => child.id === ids[0]);
      headingsList.push(item.filterHeading);
      if (item.hasChildren) {
        context = item.children;
      }
      ids = ids.slice(1);
    }
    return headingsList;
  }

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
          return [
            contentBrowserActions.updateSelectedFilters({
              selection: selectedIds,
            }),
          ];
        }
        return EMPTY;
      })
    )
  );
}
