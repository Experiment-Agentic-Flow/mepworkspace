import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';

@Injectable()
export class HvacSpecificationsEffects {
  constructor(
    private actions$: Actions<hvacSpecificationsActions.HvacSpecificationsActionsUnion>,
    private router: Router,
    private hvacShopDataService: HvacShopDataService,
    private toastService: ToastService
  ) {
    console.log('HvacSpecificationsEffects: ', 'constructor'); //TODO remove
  }

  initializeShops$ = createEffect(() => { 
    console.log('HvacSpecificationsEffects: ', 'initializeShops$ Before pipe'); //TODO remove

    return this.actions$.pipe(
      ofType(hvacSpecificationsActions.initializeShops),
      switchMap(action => {
        console.log('HvacSpecificationsEffects: ', 'initializeShops$', 'before getAllShops service call', 'Company name: ', action.companyName); //TODO remove
        return this.hvacShopDataService.getAllShops().pipe(
          map(result => {
            console.log('HvacSpecificationsEffects: ', 'initializeShops$', 'getAllShops service call success. Result: ', result); //TODO remove 
            let selectedShop = result.find(shop => shop.name === action.companyName);
            if (selectedShop) {
              console.log('HvacSpecificationsEffects: ', 'Shop with name ', action.companyName, 'found. Calling hvacSpecificationsActions.shopSelectedSuccess with value: ', selectedShop.shopId); //TODO remove
              return hvacSpecificationsActions.shopSelectedSuccess(selectedShop.shopId, result); //TODO - remove shops after debugging is not needed
            } else {
              console.log('HvacSpecificationsEffects: ', 'Shop with name ', action.companyName, 'not found. Creating new shop'); //TODO remove
              return hvacSpecificationsActions.createShop(action.companyName); //TODO - remove shops after debugging is not needed              
            }
          }),
          catchError(error => {
            console.log('HvacSpecificationsEffects: ', 'initializeShops$', 'getAllShops failed, triggering error: ', error); //TODO remove 
            return of(hvacSpecificationsActions.shopsError({ message: 'Failed to initialize shops', error }))
          })
        )
      })
    )}
  );

  createShop$ = createEffect(() => { 
    console.log('HvacSpecificationsEffects: ', 'createShop$ Before pipe'); //TODO remove

    return this.actions$.pipe(
      ofType(hvacSpecificationsActions.createShop),
      switchMap(action => {
        console.log('HvacSpecificationsEffects: ', 'createShop$', 'before createShop service call', 'company name: ', action.companyName); //TODO remove
        let request : ShopCreateRequest = {
          name : action.companyName,
        };
        return this.hvacShopDataService.createShop(request).pipe(
          map(result => {
            console.log('HvacSpecificationsEffects: ', 'createShop$', ' createShop servicell call Success, result id: ', result); //TODO remove 
            console.log('HvacSpecificationsEffects: ', 'createShop$', ' Calling hvacSpecificationsActions.shopSelectedSuccess with value: ', result); //TODO remove
            return hvacSpecificationsActions.shopSelectedSuccess(result, null); //TODO - remove shops after debugging is not needed
          }),
          catchError(error => {
            console.log('HvacSpecificationsEffects: ', 'createShop$', 'createShop failed, triggering error: ', error); //TODO remove 
            return of(hvacSpecificationsActions.shopsError({ message: 'Failed to initialize shops', error }))
          })
        )
      })
    )}
  );

  shopsError$ = createEffect(
    () => {
      console.log('HvacSpecificationsEffects: ', 'shopsError$ Before pipe'); //TODO remove
      
      return this.actions$.pipe(
        ofType(hvacSpecificationsActions.shopsError),
        tap((error) => {
          console.error(error);
          this.toastService.error(`${error.payload.message}`);
          this.router.navigate(['apiError']);})
        )},
    { dispatch: false }
  );
}
