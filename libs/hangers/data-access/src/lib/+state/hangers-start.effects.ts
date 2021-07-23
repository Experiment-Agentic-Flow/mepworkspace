/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, concatMap, map, take, withLatestFrom } from 'rxjs/operators';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import * as startActions from './hangers-start.actions';
import * as initActions from './hangers-initialize.actions';
import * as statusActions from './hangers-status.actions';
import { getHangersState } from './hangers.selectors';

@Injectable()
export class HangersStartEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected clientService: HangersUiClientService,
  ) {}

  startDistribution = createEffect(() =>
    this.action$.pipe(
      ofType(startActions.StartDistribution),
      withLatestFrom(this.store$.select(store => store.hangers)),
      concatMap(([_, storeState]) => {
        alert(storeState.calculationKey);
        return this.clientService.startCalculation(storeState.sessionId, {
          key: 'CALC-HANGERS',
          properties: new Map<string, any>()
        }).pipe(
          map(ticket =>
            storeState.progressStatus === 'Cancel' ? startActions.StartDistributionCanceled() : startActions.StartDistributionSuccess()
          )
        );
      }),
      catchError(async () => startActions.StartDistributionCanceled())
    )
  );

  startDistributionSuccess = createEffect(() =>
    this.action$.pipe(
      ofType(startActions.StartDistributionSuccess),
      withLatestFrom(this.store$.select(store => store.hangers)),
      map(() => {
        return statusActions.PollDistributionStatus();
      })
    )
  );
}
