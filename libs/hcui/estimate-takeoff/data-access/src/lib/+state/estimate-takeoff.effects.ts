import { switchMap, take } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { catchError, exhaustMap, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private logsFacade: LogsFacade
  ) {}

  $addItem = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.addItem),
      exhaustMap((action) =>
        this.estimateItemService.addItem(action.estimateLineItem).pipe(
          map((result: EstimateLineItem) => {
            if (result && result.id) {
              return EstimateTakeoffActions.addItemSuccess({ isItemAdded: true });
            } else {
              throw new Error('There was a server error and takeoff item result is not valid.');
            }
          })
        )
      ),
      catchError(async (error) => {
        this.logsFacade.saveLog(`${error.message}`, 'error');
        return EstimateTakeoffActions.estimateTakeoffError();
      })
    )
  );

  fetchLuckinsItemPrice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.fetchLuckinsItemPrice),
      switchMap((action) =>
        this.estimateItemService.createLuckinsItemWithPrice(action.item).pipe(
          take(1),
          map((item: EstimateLineItem) => {
            return EstimateTakeoffActions.setSelectedEstimateLineItem({ item });
          }),
          catchError(async (error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return EstimateTakeoffActions.estimateTakeoffError();
          })
        )
      )
    )
  );
}
