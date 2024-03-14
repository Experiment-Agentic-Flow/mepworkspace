import { HcuiProjectsState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('Projects Selectors', () => {
  let state: HcuiProjectsState;

  beforeEach(() => {
    state = {
      projects: {
        isProjectDeleted: true,
      },
    } as unknown as HcuiProjectsState;
  });

  describe('getHasProjectDeletedError', () => {
    it('should return the isProjectDeleted value from the state', () => {
      const result = projectsQuery.getHasProjectDeletedError(state);
      expect(result).toBe(true);
    });
  });
});
