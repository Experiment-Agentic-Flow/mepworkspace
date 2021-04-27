/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { EMPTY, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { ContentBrowserFacade } from './content-browser.facade';
import * as contentBrowserActions from './content-browser.actions';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { SearchFilterCategory } from '../models/search-filter-category';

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

  loadManufacturersAndCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadManufacturersAndCategories),
      switchMap(() => {
        return [
          this.contentDataService.getAllManufacturers().then((data) => data) as any,
          this.contentDataService.getAllCategories().then((data) => data) as any,
        ];
        // return [
        //   contentBrowserActions.loadFilterCategoriesSuccess({
        //     selectionElementChildren: [
        //       {
        //         id: '0',
        //         filterHeading: 'heading',
        //         filterKey: 'key',
        //         hasChildren: true,
        //         children: [this.contentDataService.getAllCategories(), this.contentDataService.getAllManufacturers()],
        //       },
        //     ],
        //   }),
        // ];
      })
    )
  );

  // loadManufacturerOrCategoryFilteredList = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(contentBrowserActions.loadFilterSubCategoriesSuccess),
  //     withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$),
  //     switchMap(([_, selectedFilters]) => {
  //       ofType(contentBrowserActions.loadManufacturerOrCategoryFilteredList),
  //         switchMap(({ categoryOrManufacturer, filterValue }) => {
  //           if (selectedFilters.length === 0) {
  //             return EMPTY;
  //           }
  //           if (selectedFilters.length === 1) {
  //             if (categoryOrManufacturer === null || filterValue === null) {
  //               return EMPTY;
  //             }
  //             return this.contentDataService.getManufacturerOrCategoryFilteredList(categoryOrManufacturer, filterValue);
  //           }
  //         });
  //     })
  //   )
  // );

  loadDataByLevel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$, this.contentBrowserFacade.filterCategories$),
      switchMap(async ([_, selectedFilters, filterCategories]) => {
        const headingsList = this.findHeadingById(
          selectedFilters.map((value) => value.id),
          filterCategories
        );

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
        // if (headingsList.length === 5) {
        //   const selectedProduct = this.contentDataService.getFilteredDataByProductType(headingsList);
        //   //send to detail page
        // }
        return contentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: selectedFilters[selectedFilters.length - 1].children});
      })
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
