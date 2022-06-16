import { SearchResult, SelectedMatch } from '@hcworkspace/shared/autocount/model';
import {
  copyJob,
  copyJobFailure,
  copyJobSuccess
} from './jobs.actions';
import { jobsReducer, LivecountJobsState } from './jobs.reducer';

describe('LivecountJobsReducer', () => {
  describe('copyJobSuccess', () => {
    it('should set the copyJobResult', () => {
      const state = {
        copyJobResult: null       
      } as LivecountJobsState;

      const result = jobsReducer(state, copyJobSuccess({payload: <any>{job: {newJobId: "1234"}}}));

      expect(result.copyJobResult).toEqual({job: {newJobId: "1234"}});      
    });
  });

  describe('copyJobFailure', () => {
    it('should set the copyJobError', () => {
      const state = {
        copyJobError: null       
      } as LivecountJobsState;

      const result = jobsReducer(state, copyJobFailure({error: "test error"}));

      expect(result.copyJobError).toEqual("test error");      
    });
  });

});
