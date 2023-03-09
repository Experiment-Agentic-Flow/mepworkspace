import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  initializeShop,
  createShop,
  shopSelectedSuccess,
  shopSelectedFailure,
  loadMetals,
  loadMetalsSuccess,
  loadMetalsFailure,
  editMetal,
  editMetalSuccess,
  editMetalFailure,
} from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError } from 'rxjs/operators';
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
  ) {}

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createShop),
      switchMap((action) =>
        this.hvacShopDataService.createShop({ name: action.shopName }).pipe(
          map((createShopResult) => {
            return shopSelectedSuccess({ selectedShopId: createShopResult });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.shops.createShopError', error);
            this.showApiError(innerError);
            return of(shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  editMetal$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editMetal),
      switchMap((action) =>
        this.hvacShopDataService.editMetal(action.payload.metalId, action.payload.request).pipe(
          map((metal) => {
            return editMetalSuccess({ payload: metal });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.materials.editMetalError', error);
            this.showErrorNotification(innerError);
            return of(editMetalFailure({ payload: innerError }));
          })
        )
      )
    )
  );

  initializeShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(initializeShop),
      switchMap((action) =>
        this.hvacShopDataService.getShops().pipe(
          map((allShopsResult) => {
            let selectedShop = allShopsResult.find((shop) => shop.name === action.shopName);
            if (selectedShop) {
              return shopSelectedSuccess({ selectedShopId: selectedShop.shopId });
            } else {
              return createShop({ shopName: action.shopName });
            }
          }),
          catchError((error) => {
            let innerError = this.createErrorMessage('hvacSpecifications.shops.getShopsError', error);
            this.showApiError(innerError);
            return of(shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  loadMetals$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadMetals),
      switchMap((action) => {
        return this.hvacShopDataService.getAllMetals(action.shopId).pipe(
          map((metals) => {
            return loadMetalsSuccess({ metals });
          }),
          catchError((error) => {
            const innerError = this.createErrorMessage('hvacSpecifications.materials.loadMetalsError', error);
            this.showApiError(innerError);
            return of(loadMetalsFailure());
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
