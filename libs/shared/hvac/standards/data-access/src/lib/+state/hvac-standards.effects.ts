import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import * as hvacStandardsActions from './hvac-standards.actions';
import { ShopDcsService } from '../services/shop-dcs.service';
import { map, switchMap, catchError, filter } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import {
  CreateShopResponse,
  Gauge,
  PressureClass,
  ProjectStandardResponse,
  ReplaceStandardResponse,
  Shop,
  ShopStandard,
  UiStandard,
} from '@hcworkspace/shared/hvac/standards/model';
import { Guid } from 'guid-typescript';

@Injectable()
export class HvacStandardsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected translocoService: TranslocoService,
    protected router: Router,
    protected shopDcsService: ShopDcsService,
    protected toastService: MepToastService
  ) {}

  failedImportedStandards = 0;
  successfullyImportedStandards = 0;

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.createShop),
      switchMap((action) =>
        this.shopDcsService.createShop(action.createShopRequest).pipe(
          map((createShopResponse: CreateShopResponse) => {
            return hvacStandardsActions.shopSelectedSuccess({
              selectedShopId: createShopResponse.shopId,
              currency: action.createShopRequest.currency,
            });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.shops.createShopError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  createStandard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.createStandard),
      switchMap((action) =>
        this.shopDcsService.createStandard(action.createStandardRequest).pipe(
          map((newStandardId) => {
            const newStandard: UiStandard = {
              id: newStandardId,
              name: action.createStandardRequest.name,
              projectId: action.createStandardRequest?.projectId,
              pressureClasses: [],
            };
            return hvacStandardsActions.createStandardSuccess({ standard: newStandard });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.createStandardError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.createStandardFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  editMaterial$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editMaterial),
      switchMap((action) =>
        this.shopDcsService.editMaterial(action.payload.materialId, action.payload.request).pipe(
          map((material) => {
            return hvacStandardsActions.editMaterialSuccess({ payload: material });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.materials.editMaterialError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.editMaterialFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  editGauge$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editGauge),
      switchMap((action) =>
        this.shopDcsService.editGauge(action.payload.gaugeId, action.payload.request).pipe(
          map((gauge: Gauge) => {
            return hvacStandardsActions.editGaugeSuccess({ payload: gauge });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.materials.editGaugeError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.editGaugeFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  editStandard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editStandard),
      switchMap((action) =>
        this.shopDcsService
          .editStandard(action.payload.standardId, action.payload.updateStandardModel.projectId, {
            name: action.payload.updateStandardModel.name,
          })
          .pipe(
            map((replaceStandardResponse: ReplaceStandardResponse) => {
              const uiStandard: UiStandard = {
                id: replaceStandardResponse.id,
                name: replaceStandardResponse.name,
                projectId: action.payload.updateStandardModel.projectId,
                pressureClasses: action.payload.updateStandardModel.pressureClasses,
              };
              return hvacStandardsActions.editStandardSuccess({ payload: uiStandard });
            }),
            catchError((error) => {
              const innerError = this.createErrorMessage('hvacStandards.standards.editStandardError', error);
              this.showErrorNotification(innerError);
              return of(hvacStandardsActions.editStandardFailure({ payload: innerError }));
            })
          )
      )
    )
  );

  initializeShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.initializeShop),
      switchMap((action) =>
        this.shopDcsService.getAllShops().pipe(
          map((allShopsResult: Shop[]) => {
            if (allShopsResult && allShopsResult.length > 0) {
              let selectedShop = allShopsResult.find((shop) => shop.name === action.shopRequest.name);
              if (selectedShop) {
                return hvacStandardsActions.shopSelectedSuccess({
                  selectedShopId: selectedShop.id,
                  currency: selectedShop.currency,
                });
              }
            }
            return hvacStandardsActions.createShop({ createShopRequest: action.shopRequest });
          }),
          catchError((error) => {
            let innerError = this.createErrorMessage('hvacStandards.shops.getShopsError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  loadMaterials$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadMaterials),
      switchMap((action) => {
        return this.shopDcsService.getAllMaterials(action.shopId).pipe(
          map((materials) => {
            return hvacStandardsActions.loadMaterialsSuccess({ materials });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.materials.loadMaterialsError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadMaterialsFailure());
          })
        );
      })
    )
  );

  importShopStandards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.importShopStandards),
      switchMap((action) => {
        return this.shopDcsService.importShopStandards(action.shopStandardsToImport).pipe(
          map((importedResults) => {
            let successImportedStandards = importedResults.filter((result) => result !== null);
            let numberOfSuccessImportedStandards = successImportedStandards.length;

            this.showImportToastMessage(
              importedResults.length - numberOfSuccessImportedStandards,
              numberOfSuccessImportedStandards
            );
            if (numberOfSuccessImportedStandards > 0) {
              return hvacStandardsActions.importShopStandardsSuccess({
                standards: this.projectStandardsToUiStandards(successImportedStandards, action.projectId),
              });
            }
            return hvacStandardsActions.importShopStandardsFailure();
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.importStandardsError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.importShopStandardsFailure());
          })
        );
      })
    )
  );

  loadStandards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadStandards),
      switchMap((action) => {
        if (action.payload.projectId) {
          return this.shopDcsService.getAllProjectStandards(action.payload.shopId, action.payload.projectId).pipe(
            map((projectStandards) =>
              hvacStandardsActions.loadStandardsSuccess({
                standards: this.projectStandardsToUiStandards(projectStandards, action.payload.projectId),
              })
            ),
            catchError((error) => this.showLoadStandardsError(error))
          );
        } else {
          return this.shopDcsService.getAllShopStandards(action.payload.shopId).pipe(
            map((projectStandards) =>
              hvacStandardsActions.loadStandardsSuccess({
                standards: this.shopStandardsToUiStandards(projectStandards),
              })
            ),
            catchError((error) => this.showLoadStandardsError(error))
          );
        }
      })
    )
  );

  loadPressureClasses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadPressureClasses),
      switchMap((action) => {
        return this.shopDcsService.getAllPressureClasses(action.standardId).pipe(
          map((pressureClasses: PressureClass[]) => {
            return hvacStandardsActions.loadPressureClassesSuccess({ standardId: action.standardId, pressureClasses });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadPressureClassesFailure());
          })
        );
      })
    )
  );

  deleteStandard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.deleteStandard),
      switchMap((action) => {
        return this.shopDcsService.deleteStandard(action.standard).pipe(
          map(() => {
            return hvacStandardsActions.deleteStandardSuccess({ standardId: action.standard.id });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.deleteStandardError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.deleteStandardFailure());
          })
        );
      })
    )
  );

  // Whenever a material is selected, retrieve the corresponding gauges
  setSelectedMaterial$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.setSelectedMaterial),
      filter((action) => {
        return action != undefined && action.materialId != undefined;
      }),
      switchMap((action) => {
        return this.shopDcsService.getAllGauges(action.materialId).pipe(
          map((gauges) => {
            return hvacStandardsActions.loadGaugesSuccess({ gauges });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.materials.loadGaugesError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadGaugesFailure());
          })
        );
      })
    )
  );

  loadDimensions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadDimensions),
      switchMap((action) => {
        return this.shopDcsService.getAllDimensions(action.pressureClassId).pipe(
          map((dimensions) => {
            return hvacStandardsActions.loadDimensionsSuccess({ dimensions });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.dimensions.loadDimensionsError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadDimensionsFailure());
          })
        );
      })
    )
  );

  editDimension$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editDimension),
      switchMap((action) =>
        this.shopDcsService.editDimension(action.payload.dimensionId, action.payload.request).pipe(
          map((dimension) => {
            return hvacStandardsActions.editDimensionSuccess({ payload: dimension });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.dimensions.editDimensionError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.editDimensionFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  createPressureClass$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.createPressureClass),
      switchMap((action) =>
        this.shopDcsService.createPressureClass(action.request).pipe(
          map((pressureClassId) => {
            const newPressureClass: PressureClass = {
              id: pressureClassId,
              name: action.request.name,
            };
            return hvacStandardsActions.createPressureClassSuccess({
              pressureClass: newPressureClass,
              standardId: action.request.standardId,
            });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage(
              'hvacStandards.standards.pressureClass.createPressureClassError',
              error
            );
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.createPressureClassFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  deletePressureClass$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.deletePressureClass),
      switchMap((action) =>
        this.shopDcsService.deletePressureClass(action.pressureClassId).pipe(
          map(() => {
            return hvacStandardsActions.deletePressureClassSuccess({ pressureClassId: action.pressureClassId });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage(
              'hvacStandards.standards.pressureClass.deletePressureClassError',
              error
            );
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.deletePressureClassFailure());
          })
        )
      )
    )
  );

  editPressureClass$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editPressureClass),
      switchMap((action) =>
        this.shopDcsService.editPressureClass(action.payload.pressureClassId, action.payload.request).pipe(
          map((pressureClass) => {
            return hvacStandardsActions.editPressureClassSuccess({ payload: pressureClass });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage(
              'hvacStandards.standards.pressureClass.editPressureClassError',
              error
            );
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.editPressureClassFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  deleteDimension$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.deleteDimension),
      switchMap((action) =>
        this.shopDcsService.deleteDimension(action.dimensionId).pipe(
          map(() => {
            return hvacStandardsActions.deleteDimensionSuccess({ dimensionId: action.dimensionId });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.dimensions.deleteDimensionError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.deleteDimensionFailure());
          })
        )
      )
    )
  );

  createDimension$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.createDimension),
      switchMap((action) =>
        this.shopDcsService.createDimension(action.request).pipe(
          map((dimensionId) => {
            return hvacStandardsActions.createDimensionSuccess({
              payload: {
                id: dimensionId,
                longSideDimension: action.request.longSideDimension,
                gaugeLabel: action.request.gaugeLabel,
                shape: action.request.shape,
              },
            });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.dimensions.createDimensionError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.createDimensionFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  private createErrorMessage(key: string, error: any): { message: string; error: any } {
    const message = this.translocoService.translateObject(key);
    return { message, error };
  }

  private showApiError(error: any): void {
    this.showErrorNotification(error);
    this.router.navigate(['apiError']);
  }

  private showErrorNotification(error: any): void {
    console.error(error);
    this.toastService.error(error.message);
  }

  private shopStandardsToUiStandards(shopStandards: ShopStandard[]): UiStandard[] {
    {
      let standards: UiStandard[] = [];
      shopStandards.forEach((shopStandard) => {
        standards.push({
          id: shopStandard.id,
          name: shopStandard.name,
          // Temporary workaround to the standards treeview not having the pressure classes loaded
          // when the page is opened. Load a dummy pressure class which will be replaced when the user
          // clicks on the standard or expands the node.
          pressureClasses: [{ id: Guid.create().toString(), name: ' ' }],
        });
      });
      return standards;
    }
  }

  private projectStandardsToUiStandards(projectStandards: ProjectStandardResponse[], projectId: string): UiStandard[] {
    let standards: UiStandard[] = [];
    projectStandards.forEach((projectStandard) => {
      standards.push({
        id: projectStandard.id,
        name: projectStandard.name,
        projectId: projectId,
        // Temporary workaround to the standards treeview not having the pressure classes loaded
        // when the page is opened. Load a dummy pressure class which will be replaced when the user
        // clicks on the standard or expands the node.
        pressureClasses: [{ id: Guid.create().toString(), name: ' ' }],
      });
    });
    return standards;
  }

  private showImportToastMessage(failedImportedStandards: number, successfullyImportedStandards: number) {
    let successfullyMessage = this.translocoService.translateObject(
      'hvacStandards.standards.importStandardsSuccessfully'
    );
    let failedMessage = this.translocoService.translateObject('hvacStandards.standards.importStandardsFailure');

    if (failedImportedStandards === 0) {
      this.toastService.success(`${successfullyImportedStandards} ${successfullyMessage} 0 ${failedMessage}`);
      return;
    }
    if (successfullyImportedStandards === 0) {
      this.toastService.error(`0 ${successfullyMessage} ${failedImportedStandards} ${failedMessage}`);
      return;
    }
    this.toastService.warning(
      `${successfullyImportedStandards} ${successfullyMessage}  ${failedImportedStandards}  ${failedMessage}`
    );
  }

  private showLoadStandardsError(error) {
    const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardsError', error);
    this.showApiError(innerError);
    return of(hvacStandardsActions.loadStandardsFailure());
  }
}
