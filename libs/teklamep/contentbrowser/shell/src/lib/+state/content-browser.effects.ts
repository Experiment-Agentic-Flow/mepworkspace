/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { EMPTY, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { ContentBrowserFacade } from './content-browser.facade';
import * as contentBrowserActions from './content-browser.actions';
import * as sharedActions from '@hcworkspace/teklamep/shared/state';
import { ContentDataService, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class ContentBrowserEffects {
  constructor(
    private contentDataService: ContentDataService,
    private actions$: Actions,
    private contentBrowserFacade: ContentBrowserFacade,
    private router: Router
  ) {}

  loadFilterCategoriesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadFilterCategoriesSuccess),
      map(() => contentBrowserActions.updateFilterLoading({ loadingState: false }))
    )
  );

  loadFilterCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$),
      switchMap(([_, selectedFilters]) => {
        if (!selectedFilters.length) {
          return EMPTY;
        }
        const lastSelectedFilter = selectedFilters[selectedFilters.length - 1];
        if (lastSelectedFilter.hasChildren && lastSelectedFilter.children && lastSelectedFilter.children.length !== 0) {
          return [contentBrowserActions.updateFilterLoading({ loadingState: false })];
        }
        return [contentBrowserActions.updateFilterLoading({ loadingState: true })];
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  createView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.createView),
      switchMap(async (action) => {
        await this.contentDataService.createView(action.filters).toPromise();
        return contentBrowserActions.createViewSuccess();
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  loadManufacturersAndCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadManufacturersAndDisciplines),
      switchMap(async () => {
        const initialData = await this.contentDataService.getInitialData();
        return contentBrowserActions.loadFilterCategoriesSuccess({
          selectionElementChildren: initialData,
        });
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  loadDataByLevel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.selectedFilterCategories$, this.contentBrowserFacade.filterCategories$),
      switchMap(async ([action, selectedFilters, filterCategories]) => {
        if (!selectedFilters.length) {
          return contentBrowserActions.changeSelectedManufacturerOrDiscipline();
        }
        const headingsList = this.findHeadingById(action.selection, filterCategories);

        if (headingsList.length === 2) {
          const children = await this.contentDataService.getManufacturerOrDisciplineFilteredList(headingsList);
          return contentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: children });
        }
        if (headingsList.length === 3) {
          const children = await this.contentDataService.getComponentGroupFilteredList(headingsList);
          return contentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: children });
        }

        return contentBrowserActions.loadFilterCategoriesSuccess({
          selectionElementChildren: selectedFilters[selectedFilters.length - 1].children,
        });
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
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
          return headingsList[0] === this.contentDataService.discipline
            ? contentBrowserActions.changeSelectedDiscipline({ selected: lastItemSelected })
            : contentBrowserActions.changeSelectedManufacturer({ selected: [lastItemSelected] });
        }
        if (headingsList.length === 3) {
          return contentBrowserActions.changeSelectedComponentGroup({ selected: lastItemSelected });
        }
        if (headingsList.length === 4) {
          return contentBrowserActions.changeSelectedProductType({ selected: lastItemSelected });
        }
        return contentBrowserActions.changeSelectedManufacturerOrDiscipline();
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  navigateToDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.changeSelectedProductType),
      map((_) => {
        this.router.navigate(['/details']);
        return contentBrowserActions.resetDetailsFilters();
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
