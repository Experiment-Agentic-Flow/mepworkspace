import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import * as BidBreakdownActions from './bid-breakdown.actions';

@Injectable()
export class BidBreakdownEffects {

  private readonly actions$ = inject(Actions);
  private readonly bidBreakdownService = inject(BidBreakdownService);

  loadBidBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.loadBidBreakdowns),
      switchMap(() =>
        this.bidBreakdownService.getBidBreakdowns().pipe(
          map((bidBreakdownDefinitions) =>
            BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdownDefinitions })
          ),
          catchError((error) => {
            console.error('Error loading bid breakdowns', error);
            return of(BidBreakdownActions.bidBreakdownsLoadError({ error }));
          })
        )
      )
    )
  );
}
