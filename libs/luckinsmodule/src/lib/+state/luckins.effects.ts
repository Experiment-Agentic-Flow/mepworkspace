import * as LuckinsActions from './luckins.actions';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, catchError, map, take, tap, withLatestFrom } from 'rxjs/operators';
import { of, EMPTY } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { LuckinsFacade } from './luckins.facade';
import { LuckinsPriceUpdateService } from '../services/luckins-price-update.service';

@Injectable()
export class LuckinsEffects {
  constructor(
    private actions$: Actions,
    private luckinsPriceUpdateService: LuckinsPriceUpdateService,
    private stateService: StateService,
    private luckinsFacade: LuckinsFacade
  ) {}

  loadError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LuckinsActions.luckinsLoadError),
        map(action => action.payload),
        tap(error => {
          // this.luckinsService.setError(error);
        })
      ),
    { dispatch: false }
  );

  checkForPriceUpdates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LuckinsActions.checkForPriceUpdates, LuckinsActions.cancelCheckForPriceUpdates),
      withLatestFrom(this.stateService.summaryLuckinsPricedItems$),
      switchMap(([action, summaryLuckinsPricedItems]) =>
        action.type === LuckinsActions.cancelCheckForPriceUpdates.type ||
        (summaryLuckinsPricedItems == null || summaryLuckinsPricedItems.length === 0)
          ? EMPTY
          : this.luckinsPriceUpdateService.checkForPriceUpdate(summaryLuckinsPricedItems).pipe(
              take(1),
              map(data => {
                return LuckinsActions.priceUpdatesLoaded({ payload: data });
              }),
              catchError(error => of(LuckinsActions.luckinsLoadError({ payload: error })))
            )
      )
    )
  );

  applyPriceUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LuckinsActions.applyPriceUpdate),
      withLatestFrom(this.luckinsFacade.priceUpdatesResults$, this.stateService.selectedEstimateId$),
      switchMap(([action, priceToUpdate, selectedEstimateId]) =>
        this.luckinsPriceUpdateService.applyPriceUpdate(selectedEstimateId, priceToUpdate).pipe(
          take(1),
          map(() => {
            return LuckinsActions.applyPriceUpdateSuccess();
          }),
          catchError(error =>
            of(LuckinsActions.applyPriceUpdateFailed(), LuckinsActions.luckinsLoadError({ payload: error }))
          )
        )
      )
    )
  );
}
