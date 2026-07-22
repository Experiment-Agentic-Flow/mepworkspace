/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, withLatestFrom } from 'rxjs/operators';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import * as statusActions from './hangers-status.actions';
import { ClientController } from '../services/client-controller';
import { HangersStatusFacade } from './hangers-status.facade';

@Injectable()
export class HangersStatusEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected clientService: HangersUiClientService,
    protected clientController: ClientController,
    protected hangersStatusFacade: HangersStatusFacade
  ) {}

  pollDistribution = createEffect(() =>
    this.action$.pipe(
      ofType(statusActions.PollDistributionStatus),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(([_, storeState]) => {
        if (storeState.progressStatus === 'Poll') {
          this.clientService.getDistributionStatus(storeState.sessionId).subscribe((status) => {
            switch (status) {
              case 'Succeeded': {
                this.hangersStatusFacade.dispatchPollDistributionSuccess();
                break;
              }
              case 'InProgress':
              case 'Created': {
                this.hangersStatusFacade.delayPollDistributionStatus(500);
                break;
              }
              case 'Failed': {
                this.hangersStatusFacade.dispatchPollDistributionCanceled();
                break;
              }
            }
            return statusActions.PollDistributionFinished();
          });
        } else {
          this.hangersStatusFacade.delayPollDistributionStatus(500);
        }

        return statusActions.PollDistributionFinished();
      })
    )
  );

  pollDistributionSuccess = createEffect(() =>
    this.action$.pipe(
      ofType(statusActions.PollDistributionSuccess),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(() => {
        this.hangersStatusFacade.dispatchStartApplyModel();

        return statusActions.PollDistributionFinished();
      })
    )
  );
}
