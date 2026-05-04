import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { PendingJobOperation } from '../models/pending-job-operation';
import { LivecountJobsActions } from './jobs.actions';
import { initialState, jobsReducer, LivecountJobsState } from './jobs.reducer';

describe('LivecountJobsReducer', () => {
  describe('manageJobWithNewProject', () => {
    it('should set the pendingJobToSave and pendingJobOperation', () => {
      const state = {
        ...initialState,
        pendingJobToSave: null,
        pendingJobOperation: null,
      } as LivecountJobsState;

      const mockJob = { name: 'Test 1', id: '1', projectId: '1234' } as Estimate;

      const result = jobsReducer(
        state,
        LivecountJobsActions.manageJobWithNewProject({
          pendingJobToSave: mockJob,
          operation: PendingJobOperation.Create,
        })
      );

      expect(result.pendingJobToSave).toEqual(mockJob);
      expect(result.pendingJobOperation).toEqual(PendingJobOperation.Create);
    });
  });

  describe('updateJobWithNewProject', () => {
    it('should set the pendingJobToSave and pendingJobOperation', () => {
      const state = {
        ...initialState,
        pendingJobToSave: null,
        pendingJobOperation: null,
      } as LivecountJobsState;

      const mockJob = { name: 'Test 2', id: '2', projectId: '5678' } as Estimate;

      const result = jobsReducer(
        state,
        LivecountJobsActions.updateJobWithNewProject({
          pendingJobToSave: mockJob,
          operation: PendingJobOperation.Update,
        })
      );

      expect(result.pendingJobToSave).toEqual(mockJob);
      expect(result.pendingJobOperation).toEqual(PendingJobOperation.Update);
    });
  });

  describe('clearPendingJobToSave', () => {
    it('should clear the pendingJobToSave and pendingJobOperation', () => {
      const state = {
        ...initialState,
        pendingJobToSave: { name: 'Test', id: '1' } as Estimate,
        pendingJobOperation: PendingJobOperation.Create,
      } as LivecountJobsState;

      const result = jobsReducer(state, LivecountJobsActions.clearPendingJobToSave());

      expect(result.pendingJobToSave).toBeNull();
      expect(result.pendingJobOperation).toBeNull();
    });
  });

  describe('setIsOnEditJob', () => {
    it('should set the isOnEditJob', () => {
      const state = {
        ...initialState,
        isOnEditJob: false,
      } as LivecountJobsState;

      const result = jobsReducer(state, LivecountJobsActions.setIsOnEditJob({ isOnEditJob: true }));

      expect(result.isOnEditJob).toEqual(true);
    });
  });
});
