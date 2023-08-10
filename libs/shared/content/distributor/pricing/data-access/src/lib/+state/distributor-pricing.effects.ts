import { Injectable } from '@angular/core';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorPricingActions from './distributor-pricing.actions';
import { DistributorPricingService } from '../services/distributor-pricing.service';
import { PublishItemsForDistributorPricingResponse } from '@hcworkspace/shared/content/distributor/pricing/model';
import { DistributorPricingFacade } from './distributor-pricing.facade';

@Injectable()
export class DistributorPricingEffects {
  constructor(
    private actions$: Actions,
    private distributorPricingService: DistributorPricingService,
    private distributorPriceFacade: DistributorPricingFacade
  ) {}

  publishPricingItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorPricingActions.publishPricingItems),
      switchMap((action) =>
        this.distributorPricingService
          .publishItemsForDistributorPricing(
            action.payload.applicationId,
            action.payload.aggregateId,
            action.payload.pricingItems
          )
          .pipe(
            map((response: PublishItemsForDistributorPricingResponse) =>
              DistributorPricingActions.publishPricingItemsSuccess({ payload: response.pricingRequestId })
            ),
            catchError(() => {
              return of(DistributorPricingActions.publishPricingItemsFailure());
            })
          )
      )
    )
  );

  publishDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorPricingActions.publishDistributors),
      withLatestFrom(this.distributorPriceFacade.pricingRequestId$),
      switchMap(([action, pricingRequestId]) =>
        this.distributorPricingService.publishDistributors(pricingRequestId, action.payload).pipe(
          map(() => {
            return DistributorPricingActions.publishDistributorsSuccess();
          }),
          catchError(() => {
            return of(DistributorPricingActions.publishDistributorsFailure());
          })
        )
      )
    )
  );

  publishDistributorsAndAcceptAlternates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorPricingActions.publishDistributorsAndAcceptAlternates),
      withLatestFrom(this.distributorPriceFacade.pricingRequestId$),
      switchMap(([action, pricingRequestId]) =>
        this.distributorPricingService.publishDistributors(pricingRequestId, action.payload, true).pipe(
          map(() => {
            return DistributorPricingActions.publishDistributorsSuccess();
          }),
          catchError(() => {
            return of(DistributorPricingActions.publishDistributorsFailure());
          })
        )
      )
    )
  );

  applyPricingSelections$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorPricingActions.applyPricingSelections),
      withLatestFrom(this.distributorPriceFacade.pricingRequestId$),
      switchMap(([_, pricingRequestId]) =>
        this.distributorPricingService.applyPricingSelections(pricingRequestId).pipe(
          map(() => {
            return DistributorPricingActions.applyPricingSelectionsSuccess();
          })
        )
      )
    )
  );

  selectLowestPrice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorPricingActions.selectLowestPrice),
      withLatestFrom(this.distributorPriceFacade.pricingRequestId$),
      switchMap(([_, pricingRequestId]) =>
        this.distributorPricingService.selectLowestPrice(pricingRequestId).pipe(
          map((selectedPricesCount) => {
            return DistributorPricingActions.selectLowestPriceSuccess({ payload: selectedPricesCount });
          })
        )
      )
    )
  );
}
