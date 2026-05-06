import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { PendingJobOperation } from '../models/pending-job-operation';
import { initialState, JOBS_FEATURE_KEY, LivecountJobsPartialState } from './jobs.reducer';
import { getIsOnEditJob, getPendingJobOperation, getPendingJobToSave } from './jobs.selectors';

describe('Livecount Jobs Selectors', () => {
  let state: LivecountJobsPartialState;

  beforeEach(() => {
    state = {
      jobs: initialState,
    };
  });

  describe('getPendingJobToSave', () => {
    it('should return the correct pendingJobToSave', () => {
      const pendingJobToSave = { name: 'Test 1', id: '1', projectId: '1234' } as Estimate;
      state[JOBS_FEATURE_KEY].pendingJobToSave = pendingJobToSave;

      const result = getPendingJobToSave(state);

      expect(result).toEqual(pendingJobToSave);
    });
  });

  describe('getPendingJobOperation', () => {
    it('should return pending job operation', () => {
      const operation = PendingJobOperation.Create;
      state[JOBS_FEATURE_KEY].pendingJobOperation = operation;

      const result = getPendingJobOperation(state);

      expect(result).toEqual(operation);
    });
  });

  describe('getIsOnEditJob', () => {
    it('should return isOnEditJob', () => {
      state[JOBS_FEATURE_KEY].isOnEditJob = false;

      const result = getIsOnEditJob(state);

      expect(result).toEqual(false);
    });
  });
});
