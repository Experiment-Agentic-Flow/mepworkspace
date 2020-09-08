/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { switchMap, map, withLatestFrom, catchError, flatMap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { of } from 'rxjs/internal/observable/of';

import { DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import * as actions from './productselector-shell.actions';
import { FiltersService } from '../filters/filters.service';
import { ProductHelper } from '../product-list/product-helper';

@Injectable()
export class ProductSelectorEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly dataService: DataAccessMsdsService,
    private readonly filtersService: FiltersService
  ) {}

  /**
   * Initialize filters
   */
  initializeFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadProductFail, actions.loadProductSuccess),
      map(action => actions.initializeFilters())
    )
  );

  /**
   * Load categories$ of pseffects
   */
  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService.loadCategories().pipe(
          map(categoriesQueryResult =>
            actions.loadCategoriesSuccess({
              categories: categoriesQueryResult
            })
          )
        )
      ),
      catchError(error => {
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Load manufacturers$ of pseffects
   */
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadCategoriesSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getManufacturersAndProductLines(
            'Piping',
            store.selectedCategory ? [store.selectedCategory] : store.categories
          )
          .pipe(
            map(manufacturerQueryResult =>
              actions.loadManufacturersSuccess({
                manufacturers: manufacturerQueryResult
              })
            )
          )
      ),
      catchError(error => {
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Load diameters$ of pseffects
   */
  loadDiameters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadCategoriesSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getDiameters(
            store.selectedCategory ? [store.selectedCategory] : store.categories,
            store.selectedManufacturers
          )
          .pipe(
            map(diametersQueryResult =>
              actions.loadDiametersSuccess({
                diameters: diametersQueryResult
              })
            )
          )
      ),
      catchError(error => {
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Load suggestions$ of pseffects
   */
  loadSuggestions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeTextSearch),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService.getSuggestionsList(store.searchedWord).pipe(
          map(suggestionsQueryResult =>
            actions.loadSuggestionsSuccess({
              suggestions: suggestionsQueryResult
            })
          )
        )
      ),
      catchError(error => {
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Set disable property on manufacturers$ of pseffects
   */
  setDisablePropertyOnManufacturersSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeCategory, actions.filterManufacturersDisabledStatus),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService.setDisableManufacturers(store.manufacturers, store.selectedCategory).pipe(
          map(manufacturersQueryResult =>
            actions.setDisablePropertyOnManufacturersSuccess({
              manufacturers: manufacturersQueryResult
            })
          )
        )
      ),
      catchError(error => {
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Set disable property on diameters$ of pseffects
   */
  setDisablePropertyOnDiametersSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeCategory, actions.changeManufacturers, actions.filterDiametersDisabledStatus),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService
          .setDisableDiameters(store.diameters, store.selectedCategory, store.selectedManufacturers)
          .pipe(
            map(diametersQueryResult =>
              actions.setDisablePropertyOnDiametersSuccess({
                diameters: diametersQueryResult
              })
            )
          )
      ),
      catchError(error => {
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * load product by id
   * TODO: what happen when query result is empty
   */
  loadProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadEditProduct),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService.getProductById(action.trimbleId).pipe(
          flatMap(result =>
            // we validate the component
            ProductHelper.parseEditProduct(result, store.manufacturerList, this.dataService)
          ),
          map(validProduct =>
            validProduct
              ? actions.loadProductSuccess({
                  product: validProduct
                })
              : // we show a warning, if the component is invalid
                actions.loadProductFail({
                  errorObject: errorUtil.wrongEditComponent,
                  errorType: errorUtil.warningType
                })
          )
        )
      ),
      catchError(err =>
        of(
          actions.loadProductFail({
            errorObject: err,
            errorType: errorUtil.errorType
          })
        )
      )
    )
  );

  /**
   * Load product fail effect
   */
  loadProductFail$ = createEffect(() =>
    // load product fail is caused by a http error or an invalidation
    this.actions$.pipe(
      ofType(actions.loadProductFail),
      map(action => {
        return action.errorType === errorUtil.warningType
          ? actions.displayWarning({ newWarning: action.errorObject })
          : actions.displayError({ newError: action.errorObject });
      })
    )
  );

  /**
   * DeselectProduct$ of pseffects
   */
  deselectProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeCategory, actions.changeDiameter, actions.changeManufacturers, actions.changeTextSearch),
      map(() => {
        return actions.selectProduct({
          selectedProduct: null
        });
      })
    )
  );

  /**
   * Categories show loading screen effect
   */
  categoriesShowLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showHideCategoriesLoadingScreen({
          showCategoriesLoadingScreen: true
        });
      })
    )
  );

  /**
   * Categories hide loading screen effect
   */
  categoriesHideLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadCategoriesSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showHideCategoriesLoadingScreen({
          showCategoriesLoadingScreen: false
        });
      })
    )
  );

  /**
   * Manufacturers show loading screen effect
   */
  manufacturersShowLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: true
        });
      })
    )
  );

  /**
   * Manufacturers hide loading screen effect
   */
  manufacturersHideLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadManufacturersSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        if (store.selectedCategory) {
          return actions.filterManufacturersDisabledStatus();
        }
        return actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: false
        });
      })
    )
  );

  /**
   * Hide loading screen on manufacturers after filtering them
   */
  manufacturersHideLoadingScreenAfterFilter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.filterManufacturersDisabledStatus),
      map(() =>
        actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: false
        })
      )
    )
  );

  /**
   * Diameters show loading screen effect
   */
  diametersShowLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showHideDiametersLoadingScreen({
          showDiametersLoadingScreen: true
        });
      })
    )
  );

  /**
   * Diameters hide loading screen effect
   */
  diametersHideLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadDiametersSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        if (store.selectedCategory || (store.selectedManufacturers && store.selectedManufacturers.length !== 0)) {
          return actions.filterDiametersDisabledStatus();
        }
        return actions.showHideDiametersLoadingScreen({ showDiametersLoadingScreen: false });
      })
    )
  );

  /**
   * Hide loading screen on diamters after filtering them
   */
  diametersHideLoadingScreenAfterFilter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.filterDiametersDisabledStatus),
      map(() => actions.showHideDiametersLoadingScreen({ showDiametersLoadingScreen: false }))
    )
  );

  /**
   * Products show loading screen effect
   */
  productsShowLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.loadEditProduct,
        actions.initializeFilters,
        actions.changeCategory,
        actions.changeDiameter,
        actions.changeManufacturers,
        actions.changeTextSearch
      ),
      withLatestFrom(this.store$.select(store => store.Products)),
      map(([action, store]) => {
        return actions.showHideProductListLoadingScreen({
          showProductListLoadingScreen: true
        });
      })
    )
  );

  /**
   * Products hide loading screen effect
   */
  productsHideLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadProductsSuccess),
      withLatestFrom(this.store$.select(store => store.Products)),
      map(([action, store]) => {
        return store.showProductListLoadingScreen
          ? actions.showHideProductListLoadingScreen({
              showProductListLoadingScreen: false
            })
          : actions.noOpAction();
      })
    )
  );
}
