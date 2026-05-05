import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PendingJobOperation } from '../models/pending-job-operation';

export const LIVECOUNT_JOBS_ACTIONS_SOURCE = 'Jobs';

export const LivecountJobsActions = createActionGroup({
  source: LIVECOUNT_JOBS_ACTIONS_SOURCE,
  events: {
    'Set Is On Edit Job': props<{ isOnEditJob: boolean }>(),
    'Manage Job With New Project': props<{ pendingJobToSave: Estimate; operation: PendingJobOperation }>(),
    'Update Job With New Project': props<{ pendingJobToSave: Estimate; operation: PendingJobOperation }>(),
    'Clear Pending Job To Save': emptyProps(),
  },
});
