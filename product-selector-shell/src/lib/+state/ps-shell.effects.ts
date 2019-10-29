/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { switchMap, map, withLatestFrom } from 'rxjs/operators';
import { Store } from '@ngrx/store';

import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import * as actions from '../+state/ps-shell.actions';
import { FiltersService } from '../filters/filters.service';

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
      )
    )
  );

  /**
   * Load manufacturers$ of pseffects
   */
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.loadCategoriesSuccess,
        actions.changeCategory,
        actions.changeDiameter
      ),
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
      )
    )
  );

  /**
   * Load diameters$ of pseffects
   */
  loadDiameters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.loadCategoriesSuccess,
        actions.changeCategory,
        actions.changeManufacturers
      ),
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
      )
    )
  );

  /**
   * Load products$ of pseffects
   */
  // loadProducts$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(
  //       actions.loadCategoriesSuccess,
  //       actions.changeCategory,
  //       actions.changeManufacturers,
  //       actions.changeDiameter,
  //       actions.changeTextSearch
  //     ),
  //     withLatestFrom(this.store$.select(store => store.Filters)),
  //     switchMap(([action, store]) =>
  //       this.dataService
  //         .getProductList(
  //           store.selectedCategory
  //             ? [store.selectedCategory]
  //             : store.categories,
  //           store.selectedManufacturers,
  //           store.selectedDiameter,
  //           store.searchedWord
  //         )
  //         .pipe(
  //           map(productsQueryResults =>
  //             actions.loadProductsSuccess({ products: productsQueryResults })
  //           )
  //         )
  //     )
  //   )
  // );

  /**
   * DeselectProduct$ of pseffects
   */
  deselectProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadProductsSuccess),
      map(() => {
        return actions.selectProduct({
          selectedProduct: null
        });
      })
    )
  );
}
