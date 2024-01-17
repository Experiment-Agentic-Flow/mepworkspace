import { Injectable } from '@angular/core';
import * as jobsActions from './jobs.actions';
import { Store } from '@ngrx/store';
import { CopyJobRequest } from '../models/copy-job-request';
import { LivecountJobsPartialState } from './jobs.reducer';
import * as JobsSelectors from './jobs.selectors';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class LivecountJobsFacade {
  copyJobResult$ = this.store.select(JobsSelectors.getCopyJobResult);
  copyJobError$ = this.store.select(JobsSelectors.getCopyJobError);
  pendingJob$ = this.store.select(JobsSelectors.getPendingJob);

  constructor(protected store: Store<LivecountJobsPartialState>) {}

  copyJob(copyJobRequest: CopyJobRequest) {
    this.store.dispatch(jobsActions.copyJob({ payload: copyJobRequest }));
  }

  manageJobWithNewProject(pendingJob: Estimate) {
    this.store.dispatch(jobsActions.manageJobWithNewProject({ pendingJob }));
  }
}
