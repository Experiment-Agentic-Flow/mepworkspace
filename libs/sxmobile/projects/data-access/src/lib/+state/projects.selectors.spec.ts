import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { getProjectsState } from './projects.selectors';

describe('Projects Selectors', () => {
  describe('getProjectsState', () => {
    it('should select the feature state', () => {
      const mockProjectsState: SxmobileProjectsState = {};
      const state = {
        [PROJECTS_FEATURE_KEY]: mockProjectsState
      };

      const result = getProjectsState(state);

      expect(result).toBe(mockProjectsState);
    });
  });
});
