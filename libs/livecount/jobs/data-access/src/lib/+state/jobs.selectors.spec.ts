import { initialState, JOBS_FEATURE_KEY, LivecountJobsPartialState } from './jobs.reducer';
import { getCopyJobError, getCopyJobResult, getIsOnEditJob, getPendingJob, getPendingJobOperation } from './jobs.selectors';
import { PendingJobOperation } from '../models/pending-job-operation';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('Livecount Jobs Selectors', () => {
  let state: LivecountJobsPartialState;

  beforeEach(() => {
    state = {
      jobs: initialState,
    };
  });

  describe('getCopyJobResult', () => {
    it('should return copy job result', () => {
      const copyJobResult = {
        job: { newJobId: '1234' },
      };
      state[JOBS_FEATURE_KEY].copyJobResult = copyJobResult;

      const result = getCopyJobResult(state);

      expect(result).toEqual(copyJobResult);
    });
  });

  describe('getCopyJobError', () => {
    it('should return copy job error', () => {
      const copyJobError = 'test error';
      state[JOBS_FEATURE_KEY].copyJobError = copyJobError;

      const result = getCopyJobError(state);

      expect(result).toEqual(copyJobError);
    });
  });

  describe('getPendingJob', () => {
    it('should return pending job', () => {
      const pendingJob = { name: 'Test 1', id: '1', projectId: '1234' } as Estimate;
      state[JOBS_FEATURE_KEY].pendingJob = pendingJob;

      const result = getPendingJob(state);

      expect(result).toEqual(pendingJob);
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
