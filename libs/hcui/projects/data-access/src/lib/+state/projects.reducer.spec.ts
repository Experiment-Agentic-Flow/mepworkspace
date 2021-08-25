import { initialState, projectsReducer, ProjectsState } from './projects.reducer';
import * as ProjectsActions from './projects.actions';

describe('Projects Reducer', () => {
  it('should set projects with projects result on loadUserProjectsSuccess', () => {
    const projectsResponse = [{
      name: 'Project 1'
    }];
    const action = ProjectsActions.loadUserProjectsSuccess({
      projects: projectsResponse,
    });

    const newState = projectsReducer(initialState, action);

    expect(newState.projects).toEqual(projectsResponse);
  });
});
