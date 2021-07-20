/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { select, Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as actions from './elementselector-shell.actions';
import {
  categories,
  ductCategories,
  ductFittingsCategories,
  pipeCategories,
  UtilsService,
} from '@hcworkspace/teklamep/elementselector/util';
import { DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { switchMap, map, withLatestFrom, catchError, flatMap } from 'rxjs/operators';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';

import { FiltersService } from '../filters/filters.service';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

@Injectable()
export class ElementSelectorEffects {
  discipline: string;

  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly dataService: DataAccessMsdsService,
    private readonly utilService: UtilsService,
    private readonly filtersService: FiltersService,
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>
  ) {}

  /**
   * Load categories$ of pseffects
   */
  loadFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select((store) => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService.loadCategories().pipe(
          map((categoriesQueryResult) =>
            actions.loadFittingsSuccess({
              fittingsList: categoriesQueryResult.categoriesList,
              newFitting: action.editComponent
                ? action.editComponent.attributeSets.item.data.category.toLowerCase()
                : categoriesQueryResult.defaultFitting,
            })
          )
        )
      ),
      catchError((err) => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Load manufacturers effect
   */
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting, actions.changeDiscipline),
      withLatestFrom(this.store$.select((store) => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService.getManufacturersAndProductLines(store.discipline, [store.fitting]).pipe(
          map((manufacturerQueryResult) =>
            manufacturerQueryResult.length !== 0
              ? actions.loadManufacturersSuccess({
                  manufacturers: manufacturerQueryResult,
                  noContent: false,
                })
              : actions.loadManufacturersSuccess({
                  manufacturers: [],
                  noContent: true,
                })
          )
        )
      ),
      catchError((err) => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Tree view show loading screen effect
   */
  treeViewShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting, actions.changeDiscipline),
      withLatestFrom(this.store$.select((store) => store.TreeView)),
      map(([action, store]) => {
        return actions.showTreeViewLoadingScreen({
          showTreeViewLoading: true,
          manufacturers: [],
          noContent: false,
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
      withLatestFrom(this.store$.select((store) => store.TreeView)),
      map(([action, store]) => {
        return actions.showTreeViewLoadingScreen({
          showTreeViewLoading: false,
          manufacturers: store.manufacturers,
          noContent: store.noContent,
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
      withLatestFrom(this.store$.select((store) => store.Filters)),
      map(([action, store]) => {
        return actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: true,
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
      withLatestFrom(this.store$.select((store) => store.Filters)),
      map(([action, store]) => {
        return actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: false,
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
      withLatestFrom(this.store$.select((store) => store.Filters)),
      switchMap(([action, store]) =>
        this.utilService.getSelectableProperties(this.discipline, store.fitting, store.selectedProductLine).pipe(
          map((selectablePropertiesResult) =>
            selectablePropertiesResult.components.length !== 0
              ? actions.loadSelectablePropertiesContentSuccess({
                  selectablePropertiesContent: selectablePropertiesResult.selectableItems,
                  components: selectablePropertiesResult.components,
                  noContent: false,
                })
              : actions.loadSelectablePropertiesContentSuccess({
                  selectablePropertiesContent: selectablePropertiesResult.selectableItems,
                  components: selectablePropertiesResult.components,
                  noContent: true,
                })
          )
        )
      ),
      catchError((err) => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Load selectable properties header effect
   */
  loadSelectablePropertiesHeader$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting),
      map((action) => {
        this.filtersStore
          .pipe(select(fromESShellReducer.getDiscipline))
          .subscribe((data) => (this.discipline = data.discipline));
        if (UserConfig.PipeDiscipline === this.discipline) {
          return actions.loadSelectablePropertiesHeaderSuccess({
            selectablePropertiesHeader: pipeCategories.get(action.newFitting)
              ? pipeCategories.get(action.newFitting)
              : categories.get(action.newFitting)
              ? categories.get(action.newFitting)
              : categories[0],
          });
        }
        if (UserConfig.PipeDiscipline !== this.discipline) {
          return actions.loadSelectablePropertiesHeaderSuccess({
            selectablePropertiesHeader: ductCategories.get(action.newFitting)
              ? ductCategories.get(action.newFitting)
              : ductFittingsCategories.get(action.newFitting)
              ? ductFittingsCategories.get(action.newFitting)
              : ductFittingsCategories[0],
          });
        }
      }),
      catchError((err) => of(actions.displayError({ newError: err })))
    )
  );

  /**
   * Load edit component effect
   */
  loadEditComponent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponent),
      withLatestFrom(this.store$.select((store) => store.EditComponent)),
      switchMap(([action]) =>
        this.dataService.getProductById(action.id).pipe(
          // based on edited component properties, we make additional request to validate this component
          flatMap((result) => this.utilService.getValidEditComponent(result)),
          map((editComponentQueryResult) =>
            editComponentQueryResult
              ? actions.loadToBeEditedComponentSuccess({
                  editComponent: editComponentQueryResult,
                })
              : // we show a warning, if the component is invalid
                actions.loadToBeEditedComponentFail({
                  errorObject: errorUtil.wrongEditComponent,
                  errorType: errorUtil.warningType,
                })
          )
        )
      ),
      catchError((err) =>
        of(
          actions.loadToBeEditedComponentFail({
            errorObject: err,
            errorType: errorUtil.errorType,
          })
        )
      )
    )
  );

  /**
   * Load edit component fail effect
   */
  loadEditComponentFail$ = createEffect(() =>
    // load edit component fail is caused by a http error or an invalidation
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponentFail),
      map((action) => {
        return action.errorType === errorUtil.warningType
          ? actions.displayWarning({ newWarning: action.errorObject })
          : actions.displayError({ newError: action.errorObject });
      })
    )
  );

  initializeFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponentSuccess, actions.loadToBeEditedComponentFail),
      withLatestFrom(this.store$.select((store) => store.EditComponent)),
      map(([action, store]) => {
        return actions.initializeFilters({
          editComponent: store.editComponent,
        });
      })
    )
  );
}
