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
      )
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
   * Delete error  effect
   */
  deleteError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(),
      // actions.loadManufacturersSuccess,
      // actions.loadDiametersSuccess,
      // actions.loadProductsSuccess,
      // actions.loadSuggestionsSuccess
      withLatestFrom(this.store$.select(store => store.Errors)),
      map(([action, store]) => {
        return actions.loadFail({
          newError: undefined
        });
      })
    )
  );
}
