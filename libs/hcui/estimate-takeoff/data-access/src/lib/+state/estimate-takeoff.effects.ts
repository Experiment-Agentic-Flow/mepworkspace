import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { catchError, exhaustMap, map, switchMap, tap } from 'rxjs/operators';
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
      exhaustMap(action =>
        this.estimateItemService.addItem(action.estimateLineItem).pipe(
          map((result: EstimateLineItem) => {
            if (result && result.id) {
              return EstimateTakeoffActions.addItemSuccess({ isItemAdded: true });
            } else {
              return EstimateTakeoffActions.estimateTakeoffError({
                message: 'Adding Estimate Takeoff Item failed!',
                error: { message: 'Server error' }
              });
            }
          })
        )
      ),
      catchError(async error =>
        EstimateTakeoffActions.estimateTakeoffError({ message: 'Adding Estimate Takeoff Item failed!', error: error })
      )
    )
  );

  estimateTakeoffError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.estimateTakeoffError),
        tap(result => {
          this.logsFacade.saveLog(`${result.message}: ${result.error.message}`, 'error');
        })
      ),
    { dispatch: false }
  );
}
