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
        console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$', 'before getAllShops service call', 'Company name: ', action.companyName); //TODO remove
        return this.hvacShopDataService.getAllShops().pipe(
          tap(() => console.log(new Date().toLocaleTimeString(), 'tap getAllShops')), //TODO remove
          map(allShopsResult => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$', 'getAllShops service call success. Result:', allShopsResult); //TODO remove 
            let selectedShop = allShopsResult.find(shop => shop.name === action.companyName);
            if (selectedShop) {
              console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'Shop with name:', action.companyName, 'found. Calling hvacSpecificationsActions.shopSelectedSuccess with value:', selectedShop.shopId); //TODO remove
              return shopSelectedSuccess({selectedShopId: selectedShop.shopId, shops: allShopsResult}); //TODO - remove shops after debugging is not needed
            } else {
              console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'Shop with name:', action.companyName, 'not found. Creating new shop'); //TODO remove
              return createShop({companyName: action.companyName});            
            }
          }),
          catchError(error => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'initializeShop$', 'getAllShops failed, triggering error:', error); //TODO remove 
            return of(shopsError({message: 'Failed to initialize shops', error}))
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
        console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'before createShop service call', 'company name:', action.companyName); //TODO remove
        let request : ShopCreateRequest = {
          name : action.companyName,
        };
        return this.hvacShopDataService.createShop(request).pipe(
          tap(() => console.log(new Date().toLocaleTimeString(), 'tap createShop')), //TODO remove
          map(createShopResult => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'CreateShop servicell call Success, result id:', createShopResult); //TODO remove 
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'Calling hvacSpecificationsActions.shopSelectedSuccess with value:', createShopResult); //TODO remove
            return shopSelectedSuccess({selectedShopId : createShopResult, shops : null}); //TODO - remove shops after debugging is not needed
          }),
          catchError(error => {
            console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsEffects:', 'createShop$', 'createShop failed, triggering error:', error); //TODO remove 
            return of(shopsError({message: 'Failed to initialize shops', error}))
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
          this.toastService.error('Error encountered while initializing the shop. Please Try Again Later. Error message: ' + action.message);
          this.router.navigate(['apiError']);})
        )},
    { dispatch: false }
  );
}
