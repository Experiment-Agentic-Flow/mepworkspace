import { Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import { JobAnalysisEntity } from './job-analysis.models';
import { JobAnalysisState, initialJobAnalysisState, jobAnalysisReducer } from './job-analysis.reducer';

describe('JobAnalysis Reducer', () => {
  const createJobAnalysisEntity = (id: string, name = ''): JobAnalysisEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid JobAnalysis actions', () => {
    it('loadJobAnalysisSuccess should return the list of known JobAnalysis', () => {
      const jobAnalysis = [createJobAnalysisEntity('PRODUCT-AAA'), createJobAnalysisEntity('PRODUCT-zzz')];
      const action = JobAnalysisActions.loadJobAnalysisSuccess({ jobAnalysis });

      const result: JobAnalysisState = jobAnalysisReducer(initialJobAnalysisState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = jobAnalysisReducer(initialJobAnalysisState, action);

      expect(result).toBe(initialJobAnalysisState);
    });
  });
});
