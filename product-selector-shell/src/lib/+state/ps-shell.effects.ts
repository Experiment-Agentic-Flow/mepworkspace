/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import * as actions from '../+state/ps-shell.actions';
import { createEffect } from '@ngrx/effects';
import { Actions, ofType } from '@ngrx/effects';
import { switchMap, map, withLatestFrom, tap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from 'libs/ps/util/src/lib/util-data';

@Injectable()
export class PSEffects {
  constructor(
    private actions$: Actions,
    private store$: Store<any>,
    private dataService: DataAccessMsdsService
  ) {}

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.initiliazeFilters
        // actions.changeManufacturers,
        // actions.changeDiameter
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) =>
        actions.loadCategoriesSuccess({ categories: util.valvesCategories })
      )
    )
  );

  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.initiliazeFilters,
        actions.changeCategory
        // actions.changeDiameter
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getManufacturersAndProductLines(
            'Piping',
            store.selectedCategory
              ? [store.selectedCategory]
              : util.valvesCategories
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

  loadDiameters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.initiliazeFilters,
        actions.changeCategory
        // actions.changeManufacturers
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getDiameters(
            store.selectedCategory
              ? [store.selectedCategory]
              : util.valvesCategories,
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

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.initiliazeProducts,
        actions.changeCategory,
        actions.changeManufacturers,
        actions.changeDiameter
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getProductList(
            store.selectedCategory
              ? [store.selectedCategory]
              : util.valvesCategories,
            store.selectedManufacturers,
            store.selectedDiameter
          )
          .pipe(
            map(productsQueryResults =>
              actions.loadProductsSuccess({ products: productsQueryResults })
            )
          )
      )
    )
  );
}
