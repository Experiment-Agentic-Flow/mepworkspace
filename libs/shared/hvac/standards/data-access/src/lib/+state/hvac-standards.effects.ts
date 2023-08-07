import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import * as hvacStandardsActions from './hvac-standards.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError, filter } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { PageResponse, Shop, Standard } from '@hcworkspace/shared/hvac/standards/model';

@Injectable()
export class HvacStandardsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected translocoService: TranslocoService,
    protected router: Router,
    protected hvacShopDataService: HvacShopDataService,
    protected toastService: MepToastService
  ) { }

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.createShop),
      switchMap((action) =>
        this.hvacShopDataService.createShop({ name: action.createShopRequest.name, currency: action.createShopRequest.currency }).pipe(
          map((createShopResult) => {
            return hvacStandardsActions.shopSelectedSuccess({payload:{ selectedShopId: createShopResult, currency: action.createShopRequest.currency }});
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
        this.hvacShopDataService.createStandard(action.createStandardRequest).pipe(
          map((newStandardId) => {
            const newStandard = {
              ...action.createStandardRequest,
              standardId: newStandardId,
            } as Standard;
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
        this.hvacShopDataService.editMaterial(action.payload.materialId, action.payload.request).pipe(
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

  editStandard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editStandard),
      switchMap((action) =>
        this.hvacShopDataService.editStandard(action.payload.standardId, action.payload.request).pipe(
          map((standard) => {
            return hvacStandardsActions.editStandardSuccess({ payload: standard });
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
        this.hvacShopDataService.getShops().pipe(
          map((allShopsResult: PageResponse<Shop>) => {
            if (allShopsResult.totalItems <= 0) {
              return hvacStandardsActions.createShop({ createShopRequest: { name: action.shopName, currency: action.currency } });
            }

            let selectedShop = allShopsResult.items.find((shop) => shop.name === action.shopName);
            if (selectedShop) {
              return hvacStandardsActions.shopSelectedSuccess({ payload: { selectedShopId: selectedShop.id, currency: selectedShop.currency } });
            }

            return hvacStandardsActions.createShop({ createShopRequest: { name: action.shopName, currency: action.currency } })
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
        return this.hvacShopDataService.getAllMaterials(action.shopId).pipe(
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

  loadStandards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadStandards),
      switchMap((action) => {
        return this.hvacShopDataService.getStandards(action.payload.shopId, action.payload.projectId).pipe(
          map((standards) => {
            return hvacStandardsActions.loadStandardsSuccess({ standards });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardsError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadStandardsFailure());
          })
        );
      })
    )
  );

  loadStandard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadStandard),
      switchMap((action) => {
        return this.hvacShopDataService.getStandard(action.standardId).pipe(
          map((standard) => {
            return hvacStandardsActions.loadStandardSuccess({ standard });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadStandardFailure());
          })
        );
      })
    )
  );

  deleteStandard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.deleteStandard),
      switchMap((action) => {
        return this.hvacShopDataService.deleteStandard(action.standardId).pipe(
          map(() => {
            return hvacStandardsActions.deleteStandardSuccess({ standardId: action.standardId });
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
        return this.hvacShopDataService.getGauges(action.materialId).pipe(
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
        return this.hvacShopDataService.getDimensions(action.pressureClassId).pipe(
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
        this.hvacShopDataService.editDimension(action.payload.dimensionId, action.payload.request).pipe(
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
        this.hvacShopDataService.createPressureClass(action.request).pipe(
          map((pressureClass) => {
            return hvacStandardsActions.createPressureClassSuccess({ payload: pressureClass });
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
        this.hvacShopDataService.deletePressureClass(action.pressureClassId).pipe(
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
        this.hvacShopDataService.editPressureClass(action.payload.pressureClassId, action.payload.request).pipe(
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
        this.hvacShopDataService.deleteDimension(action.dimensionId).pipe(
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
        this.hvacShopDataService.createDimension(action.request).pipe(
          map((dimension) => {
            return hvacStandardsActions.createDimensionSuccess({ payload: dimension });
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
}
