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
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { ContentDataService, SearchFilterCategory, stringEmpty } from '@hcworkspace/teklamep/contentbrowser/util';
import { Router } from '@angular/router';
import { ComponentPropertyPathConstants } from '@hcworkspace/teklamep/shared/content-service';
import { StateUtil } from './state.util';

@Injectable({ providedIn: 'root' })
export class ContentBrowserEffects {
  constructor(
    private contentDataService: ContentDataService,
    private actions$: Actions,
    private contentBrowserFacade: ContentBrowserFacade,
    private router: Router
  ) {}

  loadForDirectRouting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        contentBrowserActions.loadPreselectedComponentGroupForDirectRouting,
        contentBrowserActions.loadPreselectedManufacturerForDirectRouting,
        contentBrowserActions.loadPreselectedProductTypeForDirectRouting
      ),
      map(() => contentBrowserActions.updateFilterLoading({ loadingState: true }))
    )
  );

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
        const headingsList = StateUtil.findHeadingById(action.selection, filterCategories);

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

  changeEditEntity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.initializeEditMode),
      switchMap(async (action) => {
        const editEntity = await this.contentDataService.getComponentById(action.trimbleId).toPromise();
        if (!editEntity) {
          sharedActions.displayWarning({ newWarning: errorUtil.wrongEditComponent });
          return contentBrowserActions.changeEditEntityFail({
            errorObject: errorUtil.wrongEditComponent,
            errorType: errorUtil.warningType,
          });
        }
        return contentBrowserActions.changeEditEntity({ editEntity });
      }),
      catchError((error) =>
        of(
          contentBrowserActions.changeEditEntityFail({
            errorObject: error,
            errorType: errorUtil.errorType,
          })
        )
      )
    )
  );

  changeEditEntityFail$ = createEffect(() =>
    // load edit component fail is caused by a http error or an invalidation
    this.actions$.pipe(
      ofType(contentBrowserActions.changeEditEntityFail),
      map((action) => {
        return action.errorType === errorUtil.warningType
          ? sharedActions.displayWarning({ newWarning: action.errorObject })
          : sharedActions.displayError({ newError: action.errorObject });
      })
    )
  );

  initializeSelectionPageAfterNullEditEntity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.changeEditEntityFail),
      map((action) => {
        if (action.errorType === errorUtil.warningType) {
          return contentBrowserActions.loadManufacturersAndDisciplines();
        }
      })
    )
  );

  selectPropertiesFromEditEntity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.changeEditEntity),
      switchMap(async (action) =>
        contentBrowserActions.loadBreadcrumbsForDirectRouting({
          discipline: this.contentDataService.getProperty(
            action.editEntity,
            ComponentPropertyPathConstants.TradeDisciplinesPath
          ),
          componentGroup: this.contentDataService.getProperty(
            action.editEntity,
            ComponentPropertyPathConstants.ComponentGroupPath
          ),
          productType: this.contentDataService.getProperty(
            action.editEntity,
            ComponentPropertyPathConstants.ProductTypePath
          ),
        })
      ),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  changePreselectedManufacturer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadPreselectedManufacturerForDirectRouting),
      switchMap(async (action) => {
        return contentBrowserActions.changeFilterPropertiesForDirectRouting({
          filters: {
            manufacturers: [action.manufacturer],
            discipline: stringEmpty,
            componentGroup: stringEmpty,
            productType: stringEmpty,
            additionalFilters: [],
          },
        });
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  changePreselectedComponentGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadPreselectedComponentGroupForDirectRouting),
      switchMap(async (action) => {
        const disciplines = await this.contentDataService.getDisciplinesByComponentGroup(action.componentGroup);
        if (disciplines && disciplines.length) {
          return contentBrowserActions.loadBreadcrumbsForDirectRouting({
            discipline: disciplines[0],
            componentGroup: action.componentGroup,
            productType: stringEmpty,
          });
        }
        return contentBrowserActions.loadManufacturersAndDisciplines();
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  changePreselectedProductType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadPreselectedProductTypeForDirectRouting),
      switchMap(async (action) => {
        const disciplinesRequest = this.contentDataService.getDisciplinesByProductType(action.productType);
        const componentGroupsRequest = this.contentDataService.getComponentGroupsByProductType(action.productType);
        const [disciplines, componentGroups] = await Promise.all([disciplinesRequest, componentGroupsRequest]);
        if (disciplines && componentGroups && disciplines.length && componentGroups.length) {
          return contentBrowserActions.loadBreadcrumbsForDirectRouting({
            discipline: disciplines[0],
            componentGroup: componentGroups[0],
            productType: action.productType,
          });
        }
        return contentBrowserActions.loadManufacturersAndDisciplines();
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  loadBreadcrumbsForDirectRouting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadBreadcrumbsForDirectRouting),
      switchMap(async (action) =>
        contentBrowserActions.changeFilterPropertiesForDirectRouting({
          filters: {
            manufacturers: [],
            discipline: action.discipline,
            componentGroup: action.componentGroup,
            productType: action.productType,
            additionalFilters: [],
          },
        })
      )
    )
  );

  loadBreadcrumbsDataForDirectRouting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.changeFilterPropertiesForDirectRouting),
      withLatestFrom(this.contentBrowserFacade.filterCategories$),
      switchMap(async ([action, filterCategories]) => {
        const filters = filterCategories;
        const disciplinesAndManufacturersRequest: Promise<SearchFilterCategory[]> = filterCategories.length
          ? Promise.resolve(filterCategories)
          : this.contentDataService.getInitialData();
        const manufacturerOrDisciplineHeading = action.filters.discipline
          ? this.contentDataService.discipline
          : this.contentDataService.manufacturer;
        const manufacturerOrDiscipline = action.filters.discipline
          ? action.filters.discipline
          : action.filters.manufacturers[0];
        const componentGroupHeadingsList = [manufacturerOrDisciplineHeading, manufacturerOrDiscipline];
        const existingComponentGroups = filterCategories
          .find((item) => item.filterHeading === manufacturerOrDisciplineHeading)
          .children.find((item) => item.filterHeading === manufacturerOrDiscipline).children;
        const componentGroupsRequest = existingComponentGroups?.length
          ? Promise.resolve(existingComponentGroups)
          : this.contentDataService.getManufacturerOrDisciplineFilteredList(componentGroupHeadingsList);
        let productTypesRequest;
        if (action.filters.componentGroup) {
          const existingProductTypes = existingComponentGroups?.find(
            (item) => item.filterHeading === action.filters.componentGroup
          ).children;
          const productTypesHeadingsList = [...componentGroupHeadingsList, action.filters.componentGroup];
          productTypesRequest = existingProductTypes?.length
            ? Promise.resolve(existingProductTypes)
            : this.contentDataService.getComponentGroupFilteredList(productTypesHeadingsList);
        }
        const [disciplinesAndManufacturers, componentGroups, productTypes] = await Promise.all([
          disciplinesAndManufacturersRequest,
          componentGroupsRequest,
          productTypesRequest,
        ]);
        const breadcrumbsData = disciplinesAndManufacturers;
        disciplinesAndManufacturers
          .find((item) => item.filterHeading === manufacturerOrDisciplineHeading)
          .children.find((item) => item.filterHeading === manufacturerOrDiscipline).children = componentGroups;
        if (productTypes) {
          componentGroups.find((item) => item.filterHeading === action.filters.componentGroup).children = productTypes;
        }
        return contentBrowserActions.loadFilterCategoriesForDirectRoutingSuccess({
          selectionElementChildren: breadcrumbsData,
        });
      }),
      catchError((error) => of(sharedActions.displayError({ newError: error })))
    )
  );

  loadBreadcrumbsSelectedFiltersForDirectRouting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.loadFilterCategoriesForDirectRoutingSuccess),
      withLatestFrom(this.contentBrowserFacade.filterProperties$),
      switchMap(async ([action, filterProperties]) => {
        const manufacturerOrDisciplineId = filterProperties.discipline
          ? this.contentDataService.disciplineId
          : this.contentDataService.manufacturerId;
        const manufacturerOrDisciplineFilterProperty = filterProperties.discipline
          ? filterProperties.discipline
          : filterProperties.manufacturers[0];
        const disciplineSearchFilterCategory = action.selectionElementChildren
          .find((item) => item.id === manufacturerOrDisciplineId)
          .children.find((item) => item.filterHeading === manufacturerOrDisciplineFilterProperty);

        let selectedFilters = [manufacturerOrDisciplineId, disciplineSearchFilterCategory.id];
        if (filterProperties.componentGroup) {
          const componentGroupSearchFilterCategory = disciplineSearchFilterCategory.children.find(
            (item) => item.filterHeading === filterProperties.componentGroup
          );
          selectedFilters = [...selectedFilters, componentGroupSearchFilterCategory.id];
          if (filterProperties.productType) {
            const productTypeSearchFilterCategory = componentGroupSearchFilterCategory.children.find(
              (item) => item.filterHeading === filterProperties.productType
            );
            selectedFilters = [...selectedFilters, productTypeSearchFilterCategory.id];
          }
        }
        return contentBrowserActions.updateSelectedFilters({
          selection: selectedFilters,
        });
      })
    )
  );

  changeSelectedLevel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contentBrowserActions.updateSelectedFilters),
      withLatestFrom(this.contentBrowserFacade.filterCategories$),
      switchMap(async ([action, filterCategories]) => {
        const headingsList = StateUtil.findHeadingById(action.selection, filterCategories);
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
}
