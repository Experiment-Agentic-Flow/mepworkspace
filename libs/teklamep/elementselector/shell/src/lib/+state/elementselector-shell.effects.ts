/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as actions from './elementselector-shell.actions';
import * as sharedActions from '@hcworkspace/teklamep/shared/state';
import {
  Discipline,
  ductRoundCategories,
  RoundShape,
  saddleFittingName,
  UtilsService,
} from '@hcworkspace/teklamep/elementselector/util';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { switchMap, map, withLatestFrom, catchError } from 'rxjs/operators';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';

import { FiltersService } from '../filters/filters.service';
import { ElementSelectorConfig, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentService, FilterItem } from '@hcworkspace/teklamep/shared/content-service';

@Injectable()
export class ElementSelectorEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly contentService: ContentService,
    private readonly utilService: UtilsService,
    private readonly filtersService: FiltersService,
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>
  ) { }

  /**
   * Initialize disciplines
   */
  loadDisciplines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.initializeFilters),
      switchMap((action) =>
        this.filtersService.getAvailableDisciplines().pipe(
          map((disciplinesQueryResult) => {
            const disciplines =
              UserConfig.IsDisciplineGiven || UserConfig.getPortalConfig<ElementSelectorConfig>()?.discipline
                ? this.getCorrectElements(
                  disciplinesQueryResult,
                  UserConfig.Discipline ?? UserConfig.getPortalConfig<ElementSelectorConfig>()?.discipline
                )
                : disciplinesQueryResult;
            return actions.loadDisciplinesSuccess({
              editComponent: action.editComponent,
              commonProperties: action.commonProperties,
              disciplines: disciplines,
            });
          }),
          catchError((err) => of(sharedActions.displayError({ newError: err })))
        )),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    ));

  /**
   * Load shapes
   */
  loadShapes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadDisciplinesSuccess, actions.changeDiscipline),
      withLatestFrom(
        this.store$.select((store) => store.filters),
        this.store$.select((store) => store.editComponent)
      ),
      switchMap(([action, filtersStore, editStore]) =>
        this.filtersService.getAvailableShapes(filtersStore.discipline).pipe(
          map((shapesQueryResult) => {
            let shape: FilterItem = undefined;
            if (
              editStore.editComponent != undefined &&
              editStore.editComponent.attributes != undefined &&
              editStore.editComponent.attributes.shape != undefined
            ) {
              shape = this.utilService.getCorrectShapeBasedOnEditComponent(editStore.editComponent);
            }
            if (editStore.commonProperties != undefined && editStore.commonProperties.shape != undefined) {
              shape = {
                name: editStore.commonProperties.shape,
                id: editStore.commonProperties.shape,
              };
            }
            const shapes =
              UserConfig.IsShapeGiven || UserConfig.getPortalConfig<ElementSelectorConfig>()?.shape
                ? this.getCorrectElements(
                  shapesQueryResult,
                  UserConfig.Shape ?? UserConfig.getPortalConfig<ElementSelectorConfig>()?.shape
                )
                : shapesQueryResult;
            return actions.loadShapesSuccess({
              editComponent: (action as any).editComponent,
              commonProperties: (action as any).commonProperties,
              shapes: shapes,
              shape,
            });
          }),
          catchError((err) => {
            return of(sharedActions.displayError({ newError: err }));
          }))),
      catchError((err) => {
        return of(sharedActions.displayError({ newError: err }));
      })
    )
  );

  // /**
  //  * Load fittings categories
  //  */
  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadShapesSuccess),
      withLatestFrom(this.store$.select((store) => store.filters)),
      switchMap(([action, store,]) =>
        this.filtersService.loadCategories(store.discipline, store.shape).pipe(
          map((categoriesQueryResult) => {
            let newFittingValue = categoriesQueryResult.defaultFitting;

            if (action.editComponent) {
              newFittingValue = action.editComponent.product.type.toLocaleLowerCase().includes(saddleFittingName)
                ? saddleFittingName
                : action.editComponent.product.class.toLocaleLowerCase();
            } else if (
              action.commonProperties &&
              action.commonProperties.productType &&
              action.commonProperties.productType.toLocaleLowerCase().includes(saddleFittingName)
            ) {
              newFittingValue = saddleFittingName;
            } else if (action.commonProperties && action.commonProperties.productClass) {
              newFittingValue = action.commonProperties.productClass.toLocaleLowerCase();
            }
            return actions.loadFittingsSuccess({
              fittingsMap: categoriesQueryResult.categoriesMap,
              newFitting: newFittingValue,
            });
          }),
          catchError((err) => of(sharedActions.displayError({ newError: err })))
        )),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
    ));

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
          }),
          catchError((err) => of(sharedActions.displayError({ newError: err })))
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

        if (
          (UserConfig.TrimbleIdForEdit || UserConfig.getPortalConfig<ElementSelectorConfig>()?.trimbleIdForEdit) &&
          storeEdit.isComponentLoading
        ) {
          return of(noContentAction);
        }

        let fittings = [storeFilters.fitting];
        if (
          storeFilters.discipline.toLocaleLowerCase() !== Discipline.Piping.toLocaleLowerCase() &&
          (UserConfig.getPortalConfig<ElementSelectorConfig>()?.openMode ?? UserConfig.OpenMode) ===
          OpenMode.ForFlowpaths &&
          storeFilters.shape.name.toLocaleLowerCase() === RoundShape.toLocaleLowerCase()
        ) {
          fittings = [...ductRoundCategories.keys()];
        }

        return this.contentService
          .getManufacturersAndProductLines(storeFilters.discipline, fittings, storeFilters.shape.name)
          .pipe(
            map((manufacturerQueryResult) => {
              return manufacturerQueryResult && manufacturerQueryResult.length !== 0
                ? actions.loadManufacturersSuccess({
                  manufacturers: manufacturerQueryResult,
                  noContent: false,
                })
                : noContentAction;
            }),
            catchError((err) => of(sharedActions.displayError({ newError: err }))));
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
      switchMap(([_, storeFilters]) =>
        this.utilService
          .getSelectableProperties(
            storeFilters.discipline,
            storeFilters.shape.name,
            storeFilters.fitting,
            storeFilters.selectedProductLine,
            storeFilters.fittingsMap
          )
          .pipe(
            map((selectablePropertiesResult) => actions.loadSelectablePropertiesContentSuccess({
                selectablePropertiesContent: selectablePropertiesResult.selectableItems,
                components: selectablePropertiesResult.components,
                noContent: selectablePropertiesResult.components.length === 0,
              })),
            catchError((err) => of(sharedActions.displayError({ newError: err })))
          )),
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
        let mapKey = [...store.fittingsMap.keys()].find(
          (key) => action.newFitting.toLocaleLowerCase() === key.toLocaleLowerCase()
        );
        return actions.loadSelectablePropertiesHeaderSuccess({
          selectablePropertiesHeader: store.fittingsMap.get(mapKey),
        });
      }),
      catchError((err) => of(sharedActions.displayError({ newError: err })))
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
          map((editComponentQueryResult) =>
            editComponentQueryResult
              ? actions.loadToBeEditedComponentSuccess({
                editComponent: editComponentQueryResult,
              })
              : // we show a warning, if the component is invalid
              actions.loadToBeEditedComponentFail({
                errorObject: errorUtil.wrongEditComponent,
                errorType: errorUtil.warningType,
              }),

          ),
          catchError(err => of(actions.loadToBeEditedComponentFail({
            errorObject: err,
            errorType: errorUtil.errorType,
          }))

          )
        )
      ),
       catchError(err => of(actions.loadToBeEditedComponentFail({
        errorObject: err,
        errorType: errorUtil.errorType,
       })))
       ));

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

  /**
   * get the correct list of Elements. if valueTosearch is found in the list, a list with this element will be return, else the list will be return
   * @param listOfElemets
   * @param valueToSearch
   */
  private getCorrectElements(listOfElemets: FilterItem[], valueToSearch: string): FilterItem[] {
    let element = listOfElemets.find((filterElement) => filterElement.id.toUpperCase() === valueToSearch.toUpperCase());
    if (element) {
      return [element];
    }
    return listOfElemets;
  }
}
