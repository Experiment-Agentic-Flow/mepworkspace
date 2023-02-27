import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Injectable()
export class HvacSpecificationsEffects {
  constructor(
    private actions$: Actions<hvacSpecificationsActions.HvacSpecificationsActionsUnion>,
    private router: Router,
    private hvacShopDataService: HvacShopDataService,
    private toastService: ToastService
  ) {}

  initializeShops$ = createEffect(() =>
    this.actions$.pipe(
      ofType(hvacSpecificationsActions.initializeShops),
      switchMap(action =>
        this.hvacShopDataService.getAllShops().pipe(
          map(result => {
            return hvacSpecificationsActions.shopSelectedSuccess(action.companyName, result); //TODO - use company name etc
          }),
          catchError(error => {
            return of(hvacSpecificationsActions.shopsError({ message: 'Failed to initialize shops', error }))
          })
        )
      )
    )
  );

  shopsError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(hvacSpecificationsActions.shopsError),
        tap((error) => {
          console.error(error);
          this.toastService.error(`${error.payload.message}`);
          this.router.navigate(['apiError']);})
      ),
    { dispatch: false }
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
            // this is breaking and I have no idea why.
            // it would be irresponsible to waste more time on it by myself.
            // this.toastService.error(error.payload.message);
            return of(hvacSpecificationsActions.loadMetalsFailure());
          })
        );
      })
    )
  );
}
