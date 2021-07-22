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
        alert("startActions.StartDistribution");
        return this.clientService.startCalculation(storeState.sessionId, {
          key: storeState.calculationKey,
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
        // let sessionId: string = null;

        // this.store$
        //   .select(getHangersState)
        //   .pipe(take(1))
        //   .subscribe(s => (sessionId = s.sessionId));

        //   let progressStatus: string = null;

        //   this.store$
        //     .select(getHangersState)
        //     .pipe(take(1))
        //     .subscribe(s => (progressStatus = s.progressStatus));
    
        //  alert("Distribution succesfully started for session id: " + sessionId);
        //  alert("Progress status: " + progressStatus);
         
        return statusActions.PollDistributionStatus();
      })
    )
  );
}
