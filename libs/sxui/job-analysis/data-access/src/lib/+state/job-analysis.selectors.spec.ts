import { JobAnalysisEntity } from './job-analysis.models';
import { jobAnalysisAdapter, JobAnalysisPartialState, initialJobAnalysisState } from './job-analysis.reducer';
import * as JobAnalysisSelectors from './job-analysis.selectors';

describe('JobAnalysis Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getJobAnalysisId = (it: JobAnalysisEntity) => it.id;
  const createJobAnalysisEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as JobAnalysisEntity);

  let state: JobAnalysisPartialState;

  beforeEach(() => {
    state = {
      jobAnalysis: jobAnalysisAdapter.setAll(
        [
          createJobAnalysisEntity('PRODUCT-AAA'),
          createJobAnalysisEntity('PRODUCT-BBB'),
          createJobAnalysisEntity('PRODUCT-CCC'),
        ],
        {
          ...initialJobAnalysisState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('JobAnalysis Selectors', () => {
    it('getAllJobAnalysis() should return the list of JobAnalysis', () => {
      const results = JobAnalysisSelectors.getAllJobAnalysis(state);
      const selId = getJobAnalysisId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = JobAnalysisSelectors.getSelected(state) as JobAnalysisEntity;
      const selId = getJobAnalysisId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getJobAnalysisLoaded() should return the current "loaded" status', () => {
      const result = JobAnalysisSelectors.getJobAnalysisLoaded(state);

      expect(result).toBe(true);
    });

    it('getJobAnalysisError() should return the current "error" state', () => {
      const result = JobAnalysisSelectors.getJobAnalysisError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
