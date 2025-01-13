import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Store } from '@ngrx/store';
import { CopyJobRequest } from '../models/copy-job-request';
import * as jobsActions from './jobs.actions';
import { LivecountJobsPartialState } from './jobs.reducer';
import * as JobsSelectors from './jobs.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class LivecountJobsFacade {
  copyJobResult$ = this.store.select(JobsSelectors.getCopyJobResult);
  copyJobError$ = this.store.select(JobsSelectors.getCopyJobError);
  pendingJob$ = this.store.select(JobsSelectors.getPendingJob);
  isOnEditJob$ = this.store.select(JobsSelectors.getIsOnEditJob);
  isOnEditJob = toSignal(this.isOnEditJob$);

  constructor(protected store: Store<LivecountJobsPartialState>) {}

  copyJob(copyJobRequest: CopyJobRequest) {
    this.store.dispatch(jobsActions.copyJob({ payload: copyJobRequest }));
  }

  manageJobWithNewProject(pendingJob: Estimate) {
    this.store.dispatch(jobsActions.manageJobWithNewProject({ pendingJob }));
  }

  setIsOnEditJob(isOnEditJob: boolean) {
    this.store.dispatch(jobsActions.setIsOnEditJob({ isOnEditJob }));
  }
}
