import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { initializeShop, createShop, shopSelectedSuccess, shopsError } from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';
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
  ) {
    console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'constructor'); //TODO remove
  }

  initializeShop$ = createEffect(() => { 
    console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$ Before pipe'); //TODO remove

    return this.actions$.pipe(
      ofType(initializeShop),
      switchMap((action) => {
        console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$', 'before getShops service call', 'Company name: ', action.shopName); //TODO remove
        return this.hvacShopDataService.getShops().pipe(
          tap(() => console.log(new Date().toLocaleTimeString(), 'tap getShops')), //TODO remove
          map(allShopsResult => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$', 'getShops service call success. Result:', allShopsResult); //TODO remove 
            let selectedShop = allShopsResult.find(shop => shop.name === action.shopName);
            if (selectedShop) {
              console.log('HvacSpecificationsEffects:', 'initializeShop$', 'Existing shop found:', action.shopName);
              console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'Shop with name:', action.shopName, 'found. Calling hvacSpecificationsActions.shopSelectedSuccess with value:', selectedShop.shopId); //TODO remove
              return shopSelectedSuccess({selectedShopId: selectedShop.shopId});
            } else {
              console.log('HvacSpecificationsEffects:', 'initializeShop$', 'No existing shop found with name:', action.shopName, 'creating new shop...');
              console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'Shop with name:', action.shopName, 'not found. Creating new shop'); //TODO remove
              return createShop({shopName: action.shopName});            
            }
          }),
          catchError(error => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$', 'getShops failed, triggering error:', error); //TODO remove 
            return of(shopsError({message: 'Failed to retrieve list of shops.', error})); // TODO translation
          })
        )
      })
    )}
  );

  createShop$ = createEffect(() => { 
    console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$ Before pipe'); //TODO remove

    return this.actions$.pipe(
      ofType(createShop),
      switchMap((action) => {
        console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'before createShop service call', 'company name:', action.shopName); //TODO remove
        let request : ShopCreateRequest = {
          name : action.shopName,
        };
        return this.hvacShopDataService.createShop(request).pipe(
          tap(() => console.log(new Date().toLocaleTimeString(), 'tap createShop')), //TODO remove
          map(createShopResult => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'CreateShop servicell call Success, result id:', createShopResult); //TODO remove 
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'Calling hvacSpecificationsActions.shopSelectedSuccess with value:', createShopResult); //TODO remove
            return shopSelectedSuccess({selectedShopId : createShopResult});
          }),
          catchError(error => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'createShop failed, triggering error:', error); //TODO remove 
            return of(shopsError({message: 'Failed to create shop.', error})); // TODO translation
          })
        )
      })
    )}
  );

  //TODO - simply navigate away without calling this chained effect
  shopsError$ = createEffect(
    () => {
      console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'shopsError$ Before pipe'); //TODO remove
      
      return this.actions$.pipe(
        ofType(shopsError),
        tap((action) => {
          console.error(action.error);
          //TODO what is the correct approach? + translation
          this.toastService.error(action.message);
          this.router.navigate(['apiError']);})
        )},
    { dispatch: false }
  );
}
