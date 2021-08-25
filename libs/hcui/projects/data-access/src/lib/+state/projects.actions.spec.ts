import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return loadUserProjects action', () => {
    expect(fromProjects.loadUserProjects().type).toBe(
      '[Projects] Load Customer Projects'
    );
  });

  it('should return loadUserProjectsSuccess action', () => {
    expect(fromProjects.loadUserProjectsSuccess({projects: []}).type).toBe(
      '[Projects] Load Customer Projects Success'
    );
  });

  it('should return loadUserProjectsFailure action', () => {
    expect(fromProjects.loadUserProjectsFailure({errorMessage: "failed"}).type).toBe(
      '[Projects] Load Customer Projects Failure'
    );
  });

});
