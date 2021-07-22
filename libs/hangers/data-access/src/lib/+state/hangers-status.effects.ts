/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import * as statusActions from './hangers-status.actions';

@Injectable()
export class HangersStatusEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected clientService: HangersUiClientService,
  ) {}

  pollDistribution = createEffect(() =>
  this.action$.pipe(
    ofType(statusActions.PollDistributionStatus),
    withLatestFrom(this.store$.select(store => store.hangers)),
    map(([action, storeState]) => {
      alert("Start checking the poll distribution status");
      alert('Check Distribution status progress status' + storeState.progressStatus);
      //if (storeState.progressStatus === 'Poll') {
        alert('Check Distribution status');
        this.clientService
          .getDistributionStatus(storeState.sessionId)
          .subscribe(status => {
            alert("Received distribution status:" + status)
            if (status === 'Succeeded') {
              this.store$.dispatch(statusActions.PollDistributionSuccess());
            } else if (status === 'InProgress' || status === 'Created') {
              setTimeout(
                () => this.store$.dispatch(statusActions.PollDistributionStatus()),
                500
              );
            } else if (status === 'Failed') {
              alert('Distribution failed!');
              this.store$.dispatch(statusActions.PollDistributionCanceled());
            }
          });
      // } else if (storeState.progressStatus === 'Start') {
      //   setTimeout(
      //     () => this.store$.dispatch(statusActions.PollDistributionStatus()),
      //     500
      //   );
      // }

      return statusActions.PollDistributionProgress();
    })
  )
  );

  pollDistributionSuccess = createEffect(() =>
  this.action$.pipe(
    ofType(statusActions.PollDistributionSuccess),
    withLatestFrom(this.store$.select(store => store.hangers)),
    map(([_, storeState]) => {
      alert("Calculation finished");
      return statusActions.PollDistributionProgress();
    })
  )
  );
 
}
