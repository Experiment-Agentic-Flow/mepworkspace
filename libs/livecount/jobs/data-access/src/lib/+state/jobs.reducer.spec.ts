import { LivecountJobsActions } from './jobs.actions';
import { jobsReducer, LivecountJobsState, initialState } from './jobs.reducer';
import { PendingJobOperation } from '../models/pending-job-operation';
import { CopyJobResult } from '../models/copy-job-result';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('LivecountJobsReducer', () => {
  describe('copyJobSuccess', () => {
    it('should set the copyJobResult', () => {
      const state = {
        ...initialState,
        copyJobResult: null,
      } as LivecountJobsState;

      const result = jobsReducer(
        state,
        LivecountJobsActions.copyJobSuccess({ payload: <CopyJobResult>{ job: { newJobId: '1234' } } })
      );

      expect(result.copyJobResult).toEqual({ job: { newJobId: '1234' } });
    });
  });

  describe('copyJobFailure', () => {
    it('should set the copyJobError', () => {
      const state = {
        ...initialState,
        copyJobError: null,
      } as LivecountJobsState;

      const result = jobsReducer(state, LivecountJobsActions.copyJobFailure({ error: 'test error' }));

      expect(result.copyJobError).toEqual('test error');
    });
  });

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
