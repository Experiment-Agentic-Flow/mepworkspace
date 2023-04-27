import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as hvacStandardsActions from './hvac-standards.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError, filter } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class HvacStandardsEffects {
  constructor(
    private actions$: Actions,
    private translocoService: TranslocoService,
    private router: Router,
    private hvacShopDataService: HvacShopDataService,
    private toastService: ToastService
  ) { }

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.createShop),
      switchMap((action) =>
        this.hvacShopDataService.createShop({ name: action.shopName }).pipe(
          map((createShopResult) => {
            return hvacStandardsActions.shopSelectedSuccess({ selectedShopId: createShopResult });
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

  editMetal$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.editMetal),
      switchMap((action) =>
        this.hvacShopDataService.editMetal(action.payload.metalId, action.payload.request).pipe(
          map((metal) => {
            return hvacStandardsActions.editMetalSuccess({ payload: metal });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.materials.editMetalError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.editMetalFailure({ payload: innerError }));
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
          map((allShopsResult) => {
            let selectedShop = allShopsResult.find((shop) => shop.name === action.shopName);
            if (selectedShop) {
              return hvacStandardsActions.shopSelectedSuccess({ selectedShopId: selectedShop.shopId });
            } else {
              return hvacStandardsActions.createShop({ shopName: action.shopName });
            }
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

  loadMetals$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadMetals),
      switchMap((action) => {
        return this.hvacShopDataService.getAllMetals(action.shopId).pipe(
          map((metals) => {
            return hvacStandardsActions.loadMetalsSuccess({ metals });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.materials.loadMetalsError', error);
            this.showApiError(innerError);
            return of(hvacStandardsActions.loadMetalsFailure());
          })
        );
      })
    )
  );

  loadStandards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadStandards),
      switchMap((action) => {
        return this.hvacShopDataService.getStandards(action.shopId).pipe(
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
      filter(action => {
        return (action != undefined && action.materialId != undefined);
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

  // loadPressureClasses$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(hvacStandardsActions.loadPressureClasses),
  //     switchMap((action) => {
  //       return this.hvacShopDataService.getPressureClasses(action.standardId).pipe(
  //         map((pressureClasses) => {
  //           return hvacStandardsActions.loadPressureClassesSuccess({ pressureClasses });
  //         }),
  //         catchError((error) => {
  //           const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardError', error);
  //           this.showErrorNotification(innerError);
  //           return of(hvacStandardsActions.loadPressureClassesFailure());
  //         })
  //       );
  //     })
  //   )
  // );

  loadDimensions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacStandardsActions.loadDimensions),
      switchMap((action) => {
        return this.hvacShopDataService.getDimensionsByPressureClassId(action.pressureClassId).pipe(
          map((dimensions) => {
            return hvacStandardsActions.loadDimensionsSuccess({ dimensions });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardError', error);
            this.showErrorNotification(innerError);
            return of(hvacStandardsActions.loadDimensionsFailure());
          })
        );
      })
    )
  );

  // setSelectedPressureClass$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(hvacStandardsActions.setSelectedPressureClass),
  //     switchMap((action) => {
  //       return this.hvacShopDataService.getPressureClass(action.pressureClassId).pipe(
  //         map((pressureClass) => {
  //           return hvacStandardsActions.loadPressureClassSuccess({ pressureClass });
  //         }),
  //         catchError((error) => {
  //           const innerError = this.createErrorMessage('hvacStandards.standards.loadStandardError', error);
  //           this.showErrorNotification(innerError);
  //           return of(hvacStandardsActions.loadPressureClassesFailure());
  //         })
  //       );
  //     })
  //   )
  // );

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
