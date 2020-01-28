/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as actions from '../+state/es-shell.actions';
import {
  categories,
  pipeCategories
} from '@contentselectorworkspacenew/es/util';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { switchMap, map, withLatestFrom, catchError } from 'rxjs/operators';

import { FiltersService } from '../filters/filters.service';

@Injectable()
export class ESEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly dataService: DataAccessMsdsService,
    private readonly utilService: UtilsService,
    private readonly filtersService: FiltersService
  ) {}

  /**
   * Load categories$ of pseffects
   */
  loadFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService.loadCategories().pipe(
          map(categoriesQueryResult =>
            actions.loadFittingsSuccess({
              fittingsList: categoriesQueryResult.categoriesList,
              newFitting: action.editComponent
                ? action.editComponent.attributeSets.item.data.category.toLowerCase()
                : categoriesQueryResult.defaultFitting
            })
          )
        )
      ),
      catchError(err => of(actions.displayError({ newError: err })))
    )
  );

  //   /**
  //  * Load manufacturers effect
  //  */
  // loadInitialManufacturers$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(
  //       actions.loadFittingsSuccess
  //     ),
  //     withLatestFrom(this.store$.select(store => store)),
  //     switchMap(([action, store]) =>
  //       this.dataService
  //         .getManufacturersAndProductLines(store.Filters.discipline, [
  //           store.Filters.fitting
  //         ])
  //         .pipe(
  //           map(manufacturerQueryResult =>
  //             manufacturerQueryResult.length !== 0
  //               ? actions.loadManufacturersSuccess({
  //                   manufacturers: manufacturerQueryResult,
  //                   noContent: false,
  //                   preselectedManufacturer: store.,
  //                   preselectedProductLine: null
  //                 })
  //               : actions.loadManufacturersSuccess({
  //                   manufacturers: [],
  //                   noContent: true,
  //                   preselectedManufacturer: null,
  //                   preselectedProductLine: null
  //                 })
  //           )
  //         )
  //     ),
  //     catchError(err => of(actions.displayError({ newError: err })))
  //   )
  // );

  /**
   * Load manufacturers effect
   */
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.loadFittingsSuccess,
        actions.changeFitting,
        actions.changeDiscipline
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getManufacturersAndProductLines(store.discipline, [store.fitting])
          .pipe(
            map(manufacturerQueryResult =>
              manufacturerQueryResult.length !== 0
                ? actions.loadManufacturersSuccess({
                    manufacturers: manufacturerQueryResult,
                    noContent: false
                  })
                : actions.loadManufacturersSuccess({
                    manufacturers: [],
                    noContent: true
                  })
            )
          )
      ),
      catchError(err => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Tree view show loading screen effect
   */
  treeViewShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.loadFittingsSuccess,
        actions.changeFitting,
        actions.changeDiscipline
      ),
      withLatestFrom(this.store$.select(store => store.TreeView)),
      map(([action, store]) => {
        return actions.showTreeViewLoadingScreen({
          showTreeViewLoading: true,
          manufacturers: [],
          noContent: false
        });
      })
    )
  );

  /**
   * Tree view hide loading screen effect
   */
  treeViewHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadManufacturersSuccess),
      withLatestFrom(this.store$.select(store => store.TreeView)),
      map(([action, store]) => {
        return actions.showTreeViewLoadingScreen({
          showTreeViewLoading: false,
          manufacturers: store.manufacturers,
          noContent: store.noContent
        });
      })
    )
  );

  /**
   * Selectable properties show loading screen effect
   */
  selectablePropertiesShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: true
        });
      })
    )
  );

  /**
   * Selectable properties hide loading screen effect
   */
  selectablePropertiesHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSelectablePropertiesContentSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: false
        });
      })
    )
  );

  /**
   * Load selectable properties content effect
   */
  loadSelectablePropertiesContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.utilService
          .getSelectableProperties(store.fitting, store.selectedProductLine)
          .pipe(
            map(selectablePropertiesResult =>
              selectablePropertiesResult.components.length !== 0
                ? actions.loadSelectablePropertiesContentSuccess({
                    selectablePropertiesContent:
                      selectablePropertiesResult.selectableItems,
                    components: selectablePropertiesResult.components,
                    noContent: false
                  })
                : actions.loadSelectablePropertiesContentSuccess({
                    selectablePropertiesContent:
                      selectablePropertiesResult.selectableItems,
                    components: selectablePropertiesResult.components,
                    noContent: true
                  })
            )
          )
      ),
      catchError(err => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Load selectable properties header effect
   */
  loadSelectablePropertiesHeader$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting),
      map(action => {
        return actions.loadSelectablePropertiesHeaderSuccess({
          selectablePropertiesHeader: pipeCategories.get(action.newFitting)
            ? pipeCategories.get(action.newFitting)
            : categories.get(action.newFitting)
            ? categories.get(action.newFitting)
            : categories[0]
        });
      }),
      catchError(err => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Load edit component effect
   */
  loadEditComponent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponent),
      withLatestFrom(this.store$.select(store => store.EditComponent)),
      switchMap(([action, store]) =>
        this.dataService.getProductById(action.id).pipe(
          map(editComponentQueryResult =>
            editComponentQueryResult.length !== 0
              ? actions.loadToBeEditedComponentSuccess({
                  editComponent: editComponentQueryResult
                })
              : actions.loadToBeEditedComponentSuccess({ editComponent: null })
          )
        )
      ),
      catchError(err => of(actions.loadToBeEditedComponentFail({ error: err })))
    )
  );

  /**
   * Load edit component fail effect
   */
  loadEditComponentFail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponentFail),
      map(action => {
        return actions.displayError({ newError: action.error });
      })
    )
  );

  initializeFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.loadToBeEditedComponentSuccess,
        actions.loadToBeEditedComponentFail
      ),
      withLatestFrom(this.store$.select(store => store.EditComponent)),
      map(([action, store]) => {
        return actions.initializeFilters({
          editComponent: store.editComponent
        });
      })
    )
  );
}
