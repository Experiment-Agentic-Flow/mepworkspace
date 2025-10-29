import { Injectable, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { updateCustomerForDrawingsOfEstimate } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, EstimateWithCustomerId, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { Store } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import { CopyJobRequest } from '../models/copy-job-request';
import { LivecountJobsActions } from './jobs.actions';
import { LivecountJobsPartialState } from './jobs.reducer';
import * as JobsSelectors from './jobs.selectors';
import { PendingJobOperation } from '../models/pending-job-operation';

export type JobPatch = {
  name?: Estimate['name'];
  subJobs?: Estimate['subJobs'];
  measurementSystem?: Estimate['measurementSystem'];
  industry?: Estimate['industry'];
};

@Injectable({
  providedIn: 'root',
})
export class LivecountJobsFacade {
  readonly pendingJobToSelect = signal<EstimateWithCustomerId>(undefined);
  readonly pendingJobToSelect$ = toObservable(this.pendingJobToSelect);

  /**
   * A pending patch is applied to a `pendingJobToSelect` after it is selected.
   */
  private readonly pendingPatchesByJobId = new Map<string, JobPatch>();

  copyJobResult$ = this.store.select(JobsSelectors.getCopyJobResult);

  copyJobError$ = this.store.select(JobsSelectors.getCopyJobError);

  pendingJobToSave$ = this.store.select(JobsSelectors.getPendingJobToSave);
  pendingJobOperation$ = this.store.select(JobsSelectors.getPendingJobOperation);

  isOnEditJob$ = this.store.select(JobsSelectors.getIsOnEditJob);
  isOnEditJob = toSignal(this.isOnEditJob$);

  constructor(
    private customerApi: CustomerApi,
    private estimatesApi: EstimatesApi,
    protected store: Store<LivecountJobsPartialState>
  ) {}

  setPendingJobToSelect(job: EstimateWithCustomerId, subJobId: string, subJobName: string) {
    this.pendingJobToSelect.set(job);
    this.setOrClearSubJob(job.id, subJobId, subJobName);
  }

  setOrClearSubJob(jobId: string, subJobId: string, subJobName: string) {
    if (subJobId) {
      this.setSubJob(jobId, { id: subJobId, name: subJobName });
    } else {
      this.estimatesApi.clearSelectedSubJob();
    }
  }

  private setSubJob(jobId: string, subJob: SubJob) {
    this.estimatesApi.selectSubJob(subJob);
    this.patchJobById(jobId, { subJobs: [subJob] });
  }

  /**
   * After all the login setup is done (customer selected, feature flags loaded, terms accepted, etc.), call this method to set select `pendingJobToSelect`.
   */
  selectPendingJob() {
    const jobToSelect = this.pendingJobToSelect();
    if (!jobToSelect) {
      throw new Error('No pending job to select');
    }

    this.estimatesApi.selectEstimate(jobToSelect);
    this.pendingJobToSelect.set(undefined);

    this.store.dispatch(updateCustomerForDrawingsOfEstimate({ estimateId: jobToSelect.id }));

    // if customer id was never set, force update to set the current customer for the job
    const forceUpdate = !jobToSelect.customerId;

    const patch = this.pendingPatchesByJobId.get(jobToSelect.id) || {};
    this.pendingPatchesByJobId.delete(jobToSelect.id);

    this.patchSelectedJob(jobToSelect, patch, forceUpdate);
  }

  patchJobById(jobId: string, patch: JobPatch) {
    const selectedJob = this.estimatesApi.selectedEstimate();
    // if customer is not selected the request to EstimateData will fail (403)
    if (selectedJob?.id === jobId && this.customerApi.customerSelected()) {
      this.patchSelectedJob(selectedJob, patch, false);
      return;
    }

    const { patchResult } = this.applyPatch(this.pendingPatchesByJobId.get(jobId) || {}, patch);
    this.pendingPatchesByJobId.set(jobId, patchResult);
  }

  private patchSelectedJob(job: Estimate, patch: JobPatch, forceUpdate: boolean) {
    const { patchResult, anyChanges } = this.applyPatch(job, patch);
    if (anyChanges || forceUpdate) {
      this.estimatesApi.updateSelectedEstimate(patchResult);
    }
  }

  private applyPatch<TJob extends Estimate | JobPatch>(
    jobToPatch: TJob,
    patch: JobPatch
  ): { patchResult: TJob; anyChanges: boolean } {
    const patchResult = cloneDeep(jobToPatch);

    let anyChanges = false;

    if (patch.name && patchResult.name !== patch.name) {
      patchResult.name = patch.name;
      anyChanges = true;
    }

    if (patch.industry && patchResult.industry !== patch.industry) {
      patchResult.industry = patch.industry;
      anyChanges = true;
    }

    if (patch.measurementSystem && patchResult.measurementSystem !== patch.measurementSystem) {
      patchResult.measurementSystem = patch.measurementSystem;
      anyChanges = true;
    }

    if (patch.subJobs) {
      patchResult.subJobs ||= [];
      patch.subJobs.forEach((subJob) => {
        const existingIndex = patchResult.subJobs.findIndex((s) => s.id === subJob.id);
        if (existingIndex < 0) {
          patchResult.subJobs.push(subJob);
          anyChanges = true;
        } else if (patchResult.subJobs[existingIndex].name !== subJob.name) {
          patchResult.subJobs[existingIndex].name = subJob.name;
          anyChanges = true;
        }
      });
    }

    return { patchResult, anyChanges };
  }

  copyJob(copyJobRequest: CopyJobRequest) {
    this.store.dispatch(LivecountJobsActions.copyJob({ payload: copyJobRequest }));
  }

  manageJobWithNewProject(pendingJobToSave: Estimate) {
    this.store.dispatch(LivecountJobsActions.manageJobWithNewProject({ pendingJobToSave, operation: PendingJobOperation.Create }));
  }

  updateJobWithNewProject(pendingJobToSave: Estimate) {
    this.store.dispatch(LivecountJobsActions.updateJobWithNewProject({ pendingJobToSave, operation: PendingJobOperation.Update }));
  }

  setIsOnEditJob(isOnEditJob: boolean) {
    this.store.dispatch(LivecountJobsActions.setIsOnEditJob({ isOnEditJob }));
  }
}
