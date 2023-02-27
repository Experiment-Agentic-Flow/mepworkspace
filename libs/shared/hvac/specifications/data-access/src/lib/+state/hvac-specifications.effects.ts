import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { initializeShop, createShop, shopSelectedSuccess } from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';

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
              console.log('HvacSpecificationsEffects:', 'initializeShop$', 'Existing shop found:', action.shopName); // TODO remove after successful API integration
              return shopSelectedSuccess({selectedShopId: selectedShop.shopId});
            } else {
              console.log('HvacSpecificationsEffects:', 'initializeShop$', 'No existing shop found with name:', action.shopName, 'creating new shop...'); // TODO remove after successful API integration
              return createShop({shopName: action.shopName});            
            }
          }),
          catchError((error) => this.showApiError({message: 'Failed to retrieve list of shops.', error})) //TODO translation
        )
      )
    )
  );

  createShop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createShop),
      switchMap((action) => {
        let request : ShopCreateRequest = {
          name : action.shopName,
        };
        return this.hvacShopDataService.createShop(request).pipe(
          map(createShopResult => {
            return shopSelectedSuccess({selectedShopId : createShopResult});
          }),
          catchError((error) => this.showApiError({message: 'Failed to create shop.', error})) //TODO translation
        )
      })
    )
  );

  private showApiError(error : any) : Observable<any> {
    console.error(error);
    this.toastService.error(error.message);
    this.router.navigate(['apiError']);
    return of(null);
  }
}
