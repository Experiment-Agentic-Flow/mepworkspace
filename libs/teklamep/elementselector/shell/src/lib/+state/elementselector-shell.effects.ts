/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as actions from './elementselector-shell.actions';
import * as sharedActions from '@hcworkspace/teklamep/shared/state';
import { UtilsService, emptyString } from '@hcworkspace/teklamep/elementselector/util';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { switchMap, map, withLatestFrom, catchError, mergeMap } from 'rxjs/operators';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';

import { FiltersService } from '../filters/filters.service';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';

@Injectable()
export class ElementSelectorEffects {
  discipline: string;
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly contentService: ContentService,
    private readonly utilService: UtilsService,
    private readonly filtersService: FiltersService,
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>
  ) {}

  /**
   * Initialize disciplines
   */
  initializeDisciplines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      switchMap((action) =>
        UserConfig.IsDisciplineGiven
          ? of(
              actions.initializeDisciplines({
                editComponent: action.editComponent,
                commonProperties: action.commonProperties,
                disciplines: [
                  {
                    id: this.formatDisciplineName(UserConfig.Discipline),
                    name: this.formatDisciplineName(UserConfig.Discipline),
                  },
                ],
              })
            )
          : this.filtersService.getAvailableDisciplines().pipe(
              map((categoriesQueryResult) => {
                return actions.initializeDisciplines({
                  editComponent: action.editComponent,
                  commonProperties: action.commonProperties,
                  disciplines: [...categoriesQueryResult],
                });
              })
            )
      ),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    )
  );

  /**
   * Load shapes
   */
  loadShapes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeDisciplines, actions.changeDiscipline),
      withLatestFrom(this.store$.select((store) => store.filters)),
      switchMap(([action, store]) =>
        this.filtersService.getAvailableShapes(store.discipline).pipe(
          map((shapes) => {
            return actions.loadShapesSuccess({
              editComponent: (action as any).editComponent,
              commonProperties: (action as any).commonProperties,
              shapes,
            });
          })
        )
      ),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    )
  );

  // /**
  //  * Load fittings categories
  //  */
  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadShapesSuccess),
      withLatestFrom(this.store$.select((store) => store.filters)),
      switchMap(([action, store]) =>
        this.filtersService.loadCategories(store.discipline, store.shape).pipe(
          map((categoriesQueryResult) => {
            let newFittingValue = categoriesQueryResult.defaultFitting;

            if (action.editComponent) {
              newFittingValue = action.editComponent.product.type.toLocaleLowerCase().includes('saddle')
                ? action.editComponent.product.type.toLocaleLowerCase()
                : action.editComponent.product.class.toLocaleLowerCase();
            } else if (action.commonProperties && action.commonProperties.productType) {
              newFittingValue = action.commonProperties.productType.toLocaleLowerCase();
            }
            return actions.loadFittingsSuccess({
              fittingsMap: categoriesQueryResult.categoriesMap,
              newFitting: newFittingValue,
            });
          })
        )
      ),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    )
  );

  // /**
  //  * Load fittings categories when shape is changed
  //  */
  loadCategoriesBasedOnShape$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeShape),
      withLatestFrom(this.store$.select((store) => store.filters)),
      switchMap(([action, store]) =>
        this.filtersService.loadCategories(store.discipline, action.newShape).pipe(
          map((categoriesQueryResult) => {
            return actions.loadFittingsSuccess({
              fittingsMap: categoriesQueryResult.categoriesMap,
              newFitting: categoriesQueryResult.defaultFitting,
            });
          })
        )
      ),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    )
  );

  /**
   * Load manufacturers effect
   */
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting),
      withLatestFrom(
        this.store$.select((store) => store.filters),
        this.store$.select((store) => store.editComponent)
      ),
      switchMap(([_, storeFilters, storeEdit]) => {
        const noContentAction = actions.loadManufacturersSuccess({
          manufacturers: [],
          noContent: true,
        });

        if (UserConfig.TrimbleIdForEdit && storeEdit.isComponentLoading) {
          return of(noContentAction);
        }

        return this.contentService.getManufacturersAndProductLines(storeFilters.discipline, storeFilters.fitting).pipe(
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
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    )
  );

  /**
   * Tree view show loading screen effect
   */
  treeViewShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting, actions.changeDiscipline),
      map((_) =>
        actions.showTreeViewLoadingScreen({
          showTreeViewLoading: true,
          manufacturers: [],
          noContent: false,
        })
      )
    )
  );

  /**
   * Tree view hide loading screen effect
   */
  treeViewHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadManufacturersSuccess),
      withLatestFrom(this.store$.select((store) => store.treeView)),
      map(([_, store]) =>
        actions.showTreeViewLoadingScreen({
          showTreeViewLoading: false,
          manufacturers: store.manufacturers,
          noContent: store.noContent,
        })
      )
    )
  );

  /**
   * Selectable properties show loading screen effect
   */
  selectablePropertiesShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      map((_) =>
        actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: true,
        })
      )
    )
  );

  /**
   * Selectable properties hide loading screen effect
   */
  selectablePropertiesHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSelectablePropertiesContentSuccess),
      map((_) =>
        actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: false,
        })
      )
    )
  );

  /**
   * Load selectable properties content effect
   */
  loadSelectablePropertiesContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      withLatestFrom(this.store$.select((store) => store.filters)),
      switchMap(([_, store]) =>
        this.utilService
          .getSelectableProperties(
            store.discipline,
            store.shape.name,
            store.fitting,
            store.selectedProductLine,
            store.fittingsMap
          )
          .pipe(
            map((selectablePropertiesResult) =>
              actions.loadSelectablePropertiesContentSuccess({
                selectablePropertiesContent: selectablePropertiesResult.selectableItems,
                components: selectablePropertiesResult.components,
                noContent: selectablePropertiesResult.components.length === 0,
              })
            )
          )
      ),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    )
  );

  /**
   * Load selectable properties header effect
   */
  loadSelectablePropertiesHeader$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadFittingsSuccess, actions.changeFitting),
      withLatestFrom(this.filtersStore.select(fromESShellReducer.getFittings)),
      map(([action, store]) => {
        return actions.loadSelectablePropertiesHeaderSuccess({
          selectablePropertiesHeader: store.fittingsMap.get(action.newFitting),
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
      withLatestFrom(this.store$.select((store) => store.editComponent)),
      switchMap(([action]) =>
        this.contentService.getProductById(action.id).pipe(
          // based on edited component properties, we make additional request to validate this component
          mergeMap((result) => this.utilService.getValidEditComponent(result)),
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
      map((action) =>
        action.errorType === errorUtil.warningType
          ? sharedActions.displayWarning({ newWarning: action.errorObject })
          : sharedActions.displayError({ newError: action.errorObject })
      )
    )
  );

  initializeEditComponent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadToBeEditedComponentSuccess, actions.loadToBeEditedComponentFail, actions.loadCommonProperties),
      withLatestFrom(this.store$.select((store) => store.editComponent)),
      map(([_, storeEditComponent]) =>
        actions.initializeFilters({
          editComponent: storeEditComponent.editComponent,
          commonProperties: storeEditComponent.commonProperties,
        })
      )
    )
  );

  private formatDisciplineName = (discipline: string) => {
    const splittedItems = discipline.split(' ');
    let result: string = emptyString;
    splittedItems.forEach((item) => {
      result += ' ' + item[0].toUpperCase() + item.slice(1).toLowerCase();
    });
    return result.trim();
  };
}
