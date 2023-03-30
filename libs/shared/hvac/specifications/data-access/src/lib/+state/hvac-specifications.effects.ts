import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError, filter } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class HvacSpecificationsEffects {
  constructor(
    private actions$: Actions,
    private translocoService: TranslocoService,
    private router: Router,
    private hvacShopDataService: HvacShopDataService,
    private toastService: ToastService
  ) { }

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacSpecificationsActions.createShop),
      switchMap((action) =>
        this.hvacShopDataService.createShop({ name: action.shopName }).pipe(
          map((createShopResult) => {
            return hvacSpecificationsActions.shopSelectedSuccess({ selectedShopId: createShopResult });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.shops.createShopError', error);
            this.showApiError(innerError);
            return of(hvacSpecificationsActions.shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  editMetal$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacSpecificationsActions.editMetal),
      switchMap((action) =>
        this.hvacShopDataService.editMetal(action.payload.metalId, action.payload.request).pipe(
          map((metal) => {
            return hvacSpecificationsActions.editMetalSuccess({ payload: metal });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.materials.editMetalError', error);
            this.showErrorNotification(innerError);
            return of(hvacSpecificationsActions.editMetalFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  initializeShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacSpecificationsActions.initializeShop),
      switchMap((action) =>
        this.hvacShopDataService.getShops().pipe(
          map((allShopsResult) => {
            let selectedShop = allShopsResult.find((shop) => shop.name === action.shopName);
            if (selectedShop) {
              return hvacSpecificationsActions.shopSelectedSuccess({ selectedShopId: selectedShop.shopId });
            } else {
              return hvacSpecificationsActions.createShop({ shopName: action.shopName });
            }
          }),
          catchError((error) => {
            let innerError = this.createErrorMessage('hvacSpecifications.shops.getShopsError', error);
            this.showApiError(innerError);
            return of(hvacSpecificationsActions.shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  loadMetals$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacSpecificationsActions.loadMetals),
      switchMap((action) => {
        return this.hvacShopDataService.getAllMetals(action.shopId).pipe(
          map((metals) => {
            return hvacSpecificationsActions.loadMetalsSuccess({ metals });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.materials.loadMetalsError', error);
            this.showApiError(innerError);
            return of(hvacSpecificationsActions.loadMetalsFailure());
          })
        );
      })
    )
  );

  // Whenever a material is selected, retrieve the corresponding gauges 
  setSelectedMaterial$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacSpecificationsActions.setSelectedMaterial),
      filter(action => {
        return (action != undefined && action.materialId != undefined);
      }),
      switchMap((action) => {
        return this.hvacShopDataService.getGauges(action.materialId).pipe(
          map((gauges) => {
            return hvacSpecificationsActions.loadGaugesSuccess({ gauges });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.materials.loadGaugesError', error);
            this.showApiError(innerError);
            return of(hvacSpecificationsActions.loadGaugesFailure());
          })
        );
      })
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
