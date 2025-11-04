import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CopyJobRequest } from '../models/copy-job-request';
import { CopyJobResult } from '../models/copy-job-result';
import { PendingJobOperation } from '../models/pending-job-operation';


export const LIVECOUNT_JOBS_ACTIONS_SOURCE = 'Jobs';

export const LivecountJobsActions = createActionGroup({
  source: LIVECOUNT_JOBS_ACTIONS_SOURCE,
  events: {
    'Copy Job': props<{ payload: CopyJobRequest }>(),
    'Copy Job Success': props<{ payload: CopyJobResult }>(),
    'Copy Job Failure': props<{ error: any }>(),
    'Set Is On Edit Job': props<{ isOnEditJob: boolean }>(),
    'Manage Job With New Project': props<{ pendingJobToSave: Estimate; operation: PendingJobOperation }>(),
    'Update Job With New Project': props<{ pendingJobToSave: Estimate; operation: PendingJobOperation }>(),
    'Clear Pending Job To Save': emptyProps(),
  },
});
