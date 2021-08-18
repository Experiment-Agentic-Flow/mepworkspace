/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import * as statusActions from './hangers-status.actions';
import * as applyModelActions from './hangers-apply-model.actions';
import { ClientController } from '../services/client-controller';


@Injectable()
export class HangersStatusEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected clientService: HangersUiClientService,
    protected clientController: ClientController,
  ) {}

  pollDistribution = createEffect(() =>
  this.action$.pipe(
    ofType(statusActions.PollDistributionStatus),
    withLatestFrom(this.store$.select(store => store.hangers)),
    map(([_, storeState]) => {
      if (storeState.progressStatus === 'Poll') {
        this.clientService
          .getDistributionStatus(storeState.sessionId)
          .subscribe(status => {
            if (status === 'Succeeded') {
              this.store$.dispatch(statusActions.PollDistributionSuccess());
            } else if (status === 'InProgress' || status === 'Created') {
              setTimeout(
                () => this.store$.dispatch(statusActions.PollDistributionStatus()),
                500
              );
            } else if (status === 'Failed') {
              this.store$.dispatch(statusActions.PollDistributionCanceled());
            }
          });
      } else {
        setTimeout(
          () => this.store$.dispatch(statusActions.PollDistributionStatus()),
          500
        );
      }

      return statusActions.PollDistributionFinished();
    })
  )
  );

  pollDistributionSuccess = createEffect(() =>
  this.action$.pipe(
    ofType(statusActions.PollDistributionSuccess),
    withLatestFrom(this.store$.select(store => store.hangers)),
    map(() => {
      this.store$.dispatch(applyModelActions.StartApplyModel({spinnerLabel: "Updating model", spinnerVisible: true}));
      
      return statusActions.PollDistributionFinished();
    })
  )
  );
}
