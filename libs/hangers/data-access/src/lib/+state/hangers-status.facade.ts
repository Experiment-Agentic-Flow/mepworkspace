/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import * as statusActions from './hangers-status.actions';
import * as applyModelActions from './hangers-apply-model.actions';

@Injectable({
  providedIn: 'root',
})
export class HangersStatusFacade {
  constructor(
    protected readonly store: Store<any>,
    protected readonly actions$: Actions
  ) {}

  dispatchPollDistributionSuccess(): void {
    this.store.dispatch(statusActions.PollDistributionSuccess());
  }

  dispatchPollDistributionStatus(): void {
    this.store.dispatch(statusActions.PollDistributionStatus());
  }

  dispatchPollDistributionCanceled(): void {
    this.store.dispatch(statusActions.PollDistributionCanceled());
  }

  dispatchStartApplyModel(): void {
    this.store.dispatch(applyModelActions.StartApplyModel());
  }

  delayPollDistributionStatus(delay: number = 500): void {
    setTimeout(() => this.dispatchPollDistributionStatus(), delay);
  }
}
