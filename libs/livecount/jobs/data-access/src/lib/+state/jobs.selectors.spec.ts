import { SearchResult, SelectedMatch } from '@hcworkspace/shared/autocount/model';
import { LivecountJobsPartialState, JOBS_FEATURE_KEY, initialState } from './jobs.reducer';
import {
  getCopyJobResult,
  getCopyJobError
} from './jobs.selectors';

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
        job: {newJobId: "1234"}
      }
      state[JOBS_FEATURE_KEY].copyJobResult = copyJobResult;

      const result = getCopyJobResult(state);

      expect(result).toEqual(copyJobResult);
    });
  });

  describe('getCopyJobError', () => {
    it('should return copy job error', () => {
      const copyJobError = "test error"
      state[JOBS_FEATURE_KEY].copyJobError = copyJobError;

      const result = getCopyJobError(state);

      expect(result).toEqual(copyJobError);
    });
  });
});