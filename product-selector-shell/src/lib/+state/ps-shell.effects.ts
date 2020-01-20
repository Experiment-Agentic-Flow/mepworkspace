/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { switchMap, map, withLatestFrom, catchError } from 'rxjs/operators';
import { Store } from '@ngrx/store';

import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import * as actions from '../+state/ps-shell.actions';
import { FiltersService } from '../filters/filters.service';
import { of } from 'rxjs/internal/observable/of';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductListHelper } from '../product-list/product-list-helper';

@Injectable()
export class PSEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly dataService: DataAccessMsdsService,
    private readonly filtersService: FiltersService
  ) {}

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
        if (!(error instanceof HttpErrorResponse)) {
          error = { message: error.message, stack: error.stack };
        }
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
        if (!(error instanceof HttpErrorResponse)) {
          error = { message: error.message, stack: error.stack };
        }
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
            store.selectedCategory
              ? [store.selectedCategory]
              : store.categories,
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
        if (!(error instanceof HttpErrorResponse)) {
          error = { message: error.message, stack: error.stack };
        }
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
        if (!(error instanceof HttpErrorResponse)) {
          error = { message: error.message, stack: error.stack };
        }
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Set disable property on manufacturers$ of pseffects
   */
  setDisablePropertyOnManufacturersSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeCategory),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService
          .setDisableManufacturers(store.manufacturers, store.selectedCategory)
          .pipe(
            map(manufacturersQueryResult =>
              actions.setDisablePropertyOnManufacturersSuccess({
                manufacturers: manufacturersQueryResult
              })
            )
          )
      ),
      catchError(error => {
        error = { message: error.message, stack: error.stack };
        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * Set disable property on diameters$ of pseffects
   */
  setDisablePropertyOnDiametersSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeCategory, actions.changeManufacturers),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService
          .setDisableDiameters(
            store.diameters,
            store.selectedCategory,
            store.selectedManufacturers
          )
          .pipe(
            map(diametersQueryResult =>
              actions.setDisablePropertyOnDiametersSuccess({
                diameters: diametersQueryResult
              })
            )
          )
      ),
      catchError(error => {
        error = { message: error.message, stack: error.stack };

        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * load product by id
   */
  loadProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.setTrimbleIdEditMode),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService.getProductById(action.trimbleId).pipe(
          map(productQueryResult =>
            actions.loadProductSuccess({
              product: ProductListHelper.parseEntity(
                productQueryResult,
                store.manufacturers,
                this.dataService
              )
            })
          )
        )
      ),
      catchError(error => {
        error = { message: error.message, stack: error.stack };

        return of(actions.displayError({ newError: error }));
      })
    )
  );

  /**
   * DeselectProduct$ of pseffects
   */
  deselectProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.changeCategory,
        actions.changeDiameter,
        actions.changeManufacturers,
        actions.changeTextSearch
      ),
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
        return actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: false
        });
      })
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
        return actions.showHideDiametersLoadingScreen({
          showDiametersLoadingScreen: false
        });
      })
    )
  );

  /**
   * Products show loading screen effect
   */
  productsShowLoadingScreen$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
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
