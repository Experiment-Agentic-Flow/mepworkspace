/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as actions from './elementselector-shell.actions';
import {
  pipeCategories,
  pipeFittingsCategories,
  ductCategories,
  ductFittingsCategories,
  UtilsService,
} from '@hcworkspace/teklamep/elementselector/util';
import { DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { switchMap, map, withLatestFrom, catchError, flatMap, mergeMap } from 'rxjs/operators';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';

import { FiltersService } from '../filters/filters.service';
import { Discipline, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentService, IContentService, PropertyMapping } from '@hcworkspace/teklamep/shared/content-service';

@Injectable()
export class ElementSelectorEffects {
  discipline: string;
  private dataService: IContentService;
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly dataServiceMsds: DataAccessMsdsService,
    private readonly contentService: ContentService,
    private readonly utilService: UtilsService,
    private readonly filtersService: FiltersService,
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>
  ) {
    this.dataService = dataServiceMsds;
  }

  /**
   * Load categories$ of pseffects
   */
  loadFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      withLatestFrom(this.store$.select((store) => store.Filters)),
      switchMap(([action, store]) =>
        this.filtersService.loadCategories(store.discipline, store.shape).pipe(
          map((categoriesQueryResult) =>
            actions.loadFittingsSuccess({
              fittingsList: categoriesQueryResult.categoriesList,
              newFitting: action.editComponent
                ? UserConfig.UseTopazV3
                  ? PropertyMapping.productClassToCategory(
                      action.editComponent.product.class.toLowerCase(),
                      action.editComponent.product.type.toLowerCase()
                    )
                  : action.editComponent.attributeSets.item.data.category.toLowerCase()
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
      withLatestFrom(
        this.store$.select((store) => store.Filters),
        this.store$.select((store) => store.EditComponent)
      ),
      switchMap(([action, storeFilters, storeEdit]) => {
        const noContentAction = actions.loadManufacturersSuccess({
          manufacturers: [],
          noContent: true,
        });

        this.dataService = UserConfig.UseTopazV3 ? this.contentService : this.dataServiceMsds;

        if (UserConfig.TrimbleIdForEdit && storeEdit.isComponentLoading) {
          return of(noContentAction);
        }

        return this.dataService.getManufacturersAndProductLines(storeFilters.discipline, [storeFilters.fitting]).pipe(
          map((manufacturerQueryResult) =>
            manufacturerQueryResult.length !== 0
              ? actions.loadManufacturersSuccess({
                  manufacturers: manufacturerQueryResult,
                  noContent: false,
                })
              : noContentAction
          )
        );
      }),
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
        this.utilService
          .getSelectableProperties(store.discipline, store.shape.name, store.fitting, store.selectedProductLine)
          .pipe(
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
      withLatestFrom(this.filtersStore.select(fromESShellReducer.getDiscipline)),
      map(([action, store]) => {
        const categories = Discipline.Piping === store.discipline ? pipeCategories : ductCategories;
        const fittingCategories =
          Discipline.Piping === store.discipline ? pipeFittingsCategories : ductFittingsCategories;
        return actions.loadSelectablePropertiesHeaderSuccess({
          selectablePropertiesHeader: categories.get(action.newFitting)
            ? categories.get(action.newFitting)
            : fittingCategories.get(action.newFitting)
            ? fittingCategories.get(action.newFitting)
            : fittingCategories[0],
        });
      })
    )
  );

  /**
   * Load edit component effect
   */
  loadEditComponent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponent),
      withLatestFrom(this.store$.select((store) => store.EditComponent)),
      switchMap(([action]) => {
        this.dataService = UserConfig.UseTopazV3 ? this.contentService : this.dataServiceMsds;
        return this.dataService.getProductById(action.id).pipe(
          // based on edited component properties, we make additional request to validate this component
          mergeMap((result) =>
            UserConfig.UseTopazV3
              ? this.utilService.getValidEditComponentTopazV3(result)
              : this.utilService.getValidEditComponent(result)
          ),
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
        );
      }),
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
