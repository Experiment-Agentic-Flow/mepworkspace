import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@nrwl/angular';

import { LabEqTradesPartialState } from './labeqtrades.reducer';
import {
  LoadLabEqTrades,
  LabEqTradesLoaded,
  LabEqTradesLoadError,
  LabEqTradesActionTypes,
  CreateLabEqTrade,
  LabEqTradeCreated,
  LabEqTradeUpdate,
  LabEqTradeUpdated,
  LabEqTradeDelete,
  LabEqTradeDeleted,
  LabEqTradeDeleteError,
  LabEqTradeDuplicated,
  DuplicateLabEqTrade,
  LabEqTradeDuplicateError,
  RestoreLabEqTrade,
  LabEqTradeRestored,
  LabEqTradeRestoreError,
  LabEqTradeUpdateError,
  LabEqTradeHardDeleted,
  LabEqTradeHardDeleteError
} from './labeqtrades.actions';
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqTradeService } from '../services/labeqtrade.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

@Injectable()
export class LabEqTradesEffects {
  loadLabEqTrades$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.LoadLabEqTrades),
    fetch({
      run: (action: LoadLabEqTrades, state: LabEqTradesPartialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.labEqTradeService.getAllLabEqTrades().pipe(
          map(data => {
            return new LabEqTradesLoaded(data);
          })
        );
      },

      onError: (action: LoadLabEqTrades, error) => {
        console.error('Error', error);
        return new LabEqTradesLoadError(error);
      }
    })
  ));

  createLabEqTrade$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.CreateLabEqTrade),
    fetch({
      run: (action: CreateLabEqTrade) => {
        return this.labEqTradeService.add(action.payload).pipe(mergeMap(data => [new LabEqTradeCreated(data)]));
      },
      onError: (action: CreateLabEqTrade, error) => {
        console.error('Error', error);
        return new LabEqTradesLoadError(error);
      }
    })
  ));

  updateLabEqTrade$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.LabEqTradeUpdate),
    pessimisticUpdate({
      run: (action: LabEqTradeUpdate) => {
        return this.labEqTradeService.update<LabEqTradeDto>(action.payload.id, action.patch).pipe(mergeMap(data => [new LabEqTradeUpdated(data)]));
      },
      onError: (action: LabEqTradeUpdate, error: HttpErrorResponse) => {
        console.error('Error', error);
        return new LabEqTradeUpdateError({ id: action.payload.id, error: error });
      }
    })
  ));

  deleteLabEqTrade$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.LabEqTradeDelete),
    fetch({
      run: (action: LabEqTradeDelete) => {
        return this.labEqTradeService.delete(action.id).pipe(mapTo(new LabEqTradeDeleted(action.id)));
      },
      onError: (action: LabEqTradeDelete, error) => {
        console.error('Error', error);
        return new LabEqTradeDeleteError(error);
      }
    })
  ));

  hardDeleteLabEqTrade$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.LabEqTradeHardDelete),
    fetch({
      run: (action: LabEqTradeDelete) => {
        return this.labEqTradeService.hardDeleteLabEqTrade(action.id).pipe(mapTo(new LabEqTradeHardDeleted(action.id)));
      },
      onError: (action: LabEqTradeDelete, error) => {
        console.error('Error', error);
        return new LabEqTradeHardDeleteError(error);
      }
    })
  ));

  duplicateLabEqTrade$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.DuplicateLabEqTrade),
    fetch({
      run: (action: DuplicateLabEqTrade) => {
        return this.labEqTradeService.duplicateLabEqTrade(action.payload).pipe(mergeMap(data => [new LabEqTradeDuplicated(data)]));
      },
      onError: (action: DuplicateLabEqTrade, error) => {
        console.error('Error', error);
        return new LabEqTradeDuplicateError(error);
      }
    })
  ));

  restoreLabEqTrade$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqTradesActionTypes.RestoreLabEqTrade),
    fetch({
      run: (action: RestoreLabEqTrade) => {
        return this.labEqTradeService.restore<LabEqTradeDto>(action.payload).pipe(mergeMap(data => [new LabEqTradeRestored(data)]));
      },
      onError: (action: RestoreLabEqTrade, error) => {
        console.error('Error', error);
        return new LabEqTradeRestoreError(error);
      }
    })
  ));

  constructor(
    private actions$: Actions,
    private labEqTradeService: LabEqTradeService
  ) { }
}
