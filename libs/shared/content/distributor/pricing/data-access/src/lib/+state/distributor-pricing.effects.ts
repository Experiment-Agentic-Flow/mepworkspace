import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorPricingActions from './distributor-pricing.actions';
import { DistributorPricingService } from '../services/distributor-pricing.service';
import { PublishItemsForDistributorPricingResponse } from '@hcworkspace/shared/content/distributor/pricing/model';

@Injectable()
export class DistributorPricingEffects {
  constructor(private actions$: Actions, private distributorPricingService: DistributorPricingService) {}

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
              DistributorPricingActions.publishPricingItemsSuccess({ payload: response.correlationId })
            ),
            catchError(() => {
              return of(DistributorPricingActions.publishPricingItemsFailure());
            })
          )
      )
    )
  );
}
