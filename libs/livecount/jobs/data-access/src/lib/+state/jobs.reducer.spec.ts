import { LivecountJobsActions } from './jobs.actions';
import { jobsReducer, LivecountJobsState } from './jobs.reducer';

describe('LivecountJobsReducer', () => {
  describe('copyJobSuccess', () => {
    it('should set the copyJobResult', () => {
      const state = {
        copyJobResult: null,
      } as LivecountJobsState;

      const result = jobsReducer(
        state,
        LivecountJobsActions.copyJobSuccess({ payload: <any>{ job: { newJobId: '1234' } } })
      );

      expect(result.copyJobResult).toEqual({ job: { newJobId: '1234' } });
    });
  });

  describe('copyJobFailure', () => {
    it('should set the copyJobError', () => {
      const state = {
        copyJobError: null,
      } as LivecountJobsState;

      const result = jobsReducer(state, LivecountJobsActions.copyJobFailure({ error: 'test error' }));

      expect(result.copyJobError).toEqual('test error');
    });
  });

  describe('manageJobWithNewProject', () => {
    it('should set the pendingJob', () => {
      const state = {
        pendingJobToCreate: null,
      } as LivecountJobsState;

      const result = jobsReducer(
        state,
        LivecountJobsActions.manageJobWithNewProject({
          pendingJob: { name: 'Test 1', id: '1', projectId: '1234' },
        } as any)
      );

      expect(result.pendingJobToCreate).toEqual({ name: 'Test 1', id: '1', projectId: '1234' } as any);
    });
  });

  describe('setIsOnEditJob', () => {
    it('should set the isOnEditJob', () => {
      const state = {
        isOnEditJob: false,
      } as LivecountJobsState;

      const result = jobsReducer(state, LivecountJobsActions.setIsOnEditJob({ isOnEditJob: true }));

      expect(result.isOnEditJob).toEqual(true);
    });
  });
});
