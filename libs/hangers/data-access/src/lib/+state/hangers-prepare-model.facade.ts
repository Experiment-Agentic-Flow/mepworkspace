/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import * as prepareActions from './hangers-prepare.actions';
import * as startActions from './hangers-start.actions';
import { Issue } from '../models/issue.model';
import { IssueDefinition } from '../models/issue-definition.model';

@Injectable({
  providedIn: 'root',
})
export class HangersPrepareModelFacade {
  constructor(
    protected readonly store: Store<any>,
    protected readonly actions$: Actions
  ) {}

  dispatchPollCheckStatus(): void {
    this.store.dispatch(prepareActions.PollCheckStatus());
  }

  dispatchRunCheckFinished(): void {
    this.store.dispatch(prepareActions.RunCheckFinished());
  }

  dispatchPrepareDistributionFailure(issues: Issue[], issueDefinitions: IssueDefinition[]): void {
    this.store.dispatch(prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }));
  }

  dispatchPrepareDistributionIgnore(): void {
    this.store.dispatch(prepareActions.PrepareDistributionIgnore());
  }

  dispatchCheckFinished(): void {
    this.store.dispatch(prepareActions.CheckFinished());
  }

  dispatchPollUploadModelStatus(): void {
    this.store.dispatch(prepareActions.PollUploadModelStatus());
  }

  dispatchPollUploadModelStatusProgress(status: string): void {
    this.store.dispatch(prepareActions.PollUploadModelStatusProgress({ status }));
  }

  dispatchStartDistribution(sessionId: string): void {
    this.store.dispatch(startActions.StartDistribution({ sessionId }));
  }

  delayPollCheckStatus(delay: number = 500): void {
    setTimeout(() => this.dispatchPollCheckStatus(), delay);
  }

  delayPollUploadModelStatus(delay: number = 500): void {
    setTimeout(() => this.dispatchPollUploadModelStatus(), delay);
  }
}
