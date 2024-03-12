import { HcuiProjectsState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('Projects Selectors', () => {
  let state: HcuiProjectsState;

  beforeEach(() => {
    state = {
      projects: {
        hasProjectDeletedError: true,
        isProjectDeleted: false,
      },
    } as unknown as HcuiProjectsState;
  });

  describe('getHasProjectDeletedError', () => {
    it('should return the hasProjectDeletedError value from the state', () => {
      const result = projectsQuery.getHasProjectDeletedError(state);
      expect(result).toBe(true);
    });
  });

  describe('getIsProjectDeleted', () => {
    it('should return the isProjectDeleted value from the state', () => {
      const result = projectsQuery.getIsProjectDeleted(state);
      expect(result).toBe(false);
    });
  });
});
