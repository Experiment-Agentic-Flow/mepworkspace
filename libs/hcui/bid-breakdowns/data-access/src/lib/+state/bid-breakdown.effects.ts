import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, filter, map, switchMap } from 'rxjs/operators';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import * as BidBreakdownActions from './bid-breakdown.actions';

@Injectable()
export class BidBreakdownEffects {
  private readonly actions$ = inject(Actions);
  private readonly bidBreakdownService = inject(BidBreakdownService);

  loadBidBreakdownDefinitions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.loadBidBreakdownDefinitions),
      switchMap(() =>
        this.bidBreakdownService.getBidBreakdownDefinitions().pipe(
          map((bidBreakdownDefinitions) =>
            BidBreakdownActions.bidBreakdownDefinitionsLoaded({ bidBreakdownDefinitions })
          ),
          catchError((error) => {
            return of(BidBreakdownActions.bidBreakdownDefinitionsLoadError({ error }));
          })
        )
      )
    )
  );

  loadBidBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.loadBidBreakdowns),
      switchMap((action) =>
        this.bidBreakdownService.getBidBreakdowns(action.bidBreakdownDefinitionId).pipe(
          map((bidBreakdowns) => BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns })),
          catchError((error) => {
            return of(BidBreakdownActions.bidBreakdownsLoadError({ error }));
          })
        )
      )
    )
  );

  getCalculationStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.getCalculationStatus),
      switchMap(() =>
        this.bidBreakdownService.getCalculationStatus().pipe(
          map((status) => BidBreakdownActions.getCalculationStatusSuccess({ status })),
          catchError(() => {
            return of(BidBreakdownActions.getCalculationStatusFailed());
          })
        )
      )
    )
  );

  triggerForceCalculationOnWaiting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.getCalculationStatusSuccess),
      filter(({ status }) => status.currentState === 'Waiting'),
      exhaustMap(() =>
        this.bidBreakdownService.forceCalculation().pipe(
          map(() => BidBreakdownActions.forceCalculationSuccess()),
          catchError(() => of(BidBreakdownActions.forceCalculationFailed()))
        )
      )
    )
  );
}
