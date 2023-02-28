import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { initializeShop, createShop, shopSelectedSuccess, shopSelectedFailure, loadMetals, loadMetalsSuccess, loadMetalsFailure } from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Injectable()
export class HvacSpecificationsEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private hvacShopDataService: HvacShopDataService,
    private toastService: ToastService
  ) {}

  initializeShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(initializeShop),
      switchMap((action) =>
        this.hvacShopDataService.getShops().pipe(
          map(allShopsResult => {
            let selectedShop = allShopsResult.find(shop => shop.name === action.shopName);
            if (selectedShop) {
              return shopSelectedSuccess({selectedShopId: selectedShop.shopId});
            } else {
              return createShop({shopName: action.shopName});
            }
          }),
          catchError(error => {
            let innerError = {message: 'Failed to retrieve list of shops.', error}; //TODO translation
            this.showApiError(innerError);
            return of(shopSelectedFailure(innerError));
          })
        )
      )
    )
  );

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createShop),
      switchMap(action =>
        this.hvacShopDataService.createShop({name : action.shopName}).pipe(
          map(createShopResult => {
            return shopSelectedSuccess({selectedShopId : createShopResult});
          }),
          catchError(error => {
            let innerError = {message: 'Failed to create shop.', error}; //TODO translation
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
            this.showApiError({message: 'Failed to load metals.', error});
            return of(loadMetalsFailure());
          })
        );
      })
    )
  );

  private showApiError(error : any) : void {
    console.error(error);
    this.toastService.error(error.message);
    this.router.navigate(['apiError']);
  }
}
