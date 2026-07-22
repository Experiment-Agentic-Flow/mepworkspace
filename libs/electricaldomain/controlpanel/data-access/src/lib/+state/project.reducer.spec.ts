import { Action } from '@ngrx/store';
import exp from 'constants';

import * as ProjectActions from './project.actions';
import { Project } from '../models/project.models';
import { ProjectState, initialProjectState, projectReducer } from './project.reducer';

describe('Supply Reducer', () => {
  const projectState = createProjectState('PRJ01');
  const projectEntity = projectState.project ?? createProject('PRJ01');

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;
      const result = projectReducer(initialProjectState, action);
      expect(result).toBe(initialProjectState);
    });
  });

  describe('Initialize Action', () => {
    it('initPage action', () => {
      const initPageState: ProjectState = {
        loaded: false,
        error: null,
        refreshed: false,
        calcsLoaded: false,
        myProjectsLoaded: false,
      };
      const result = projectReducer(initialProjectState, ProjectActions.initPage());
      expect(result).toEqual(initPageState);
    });
  });

  describe('Initialize Project Actions', () => {
    it('initializeProject should return a Project', () => {
      const projectStateLocal = projectState;
      projectStateLocal.loaded = true;
      projectStateLocal.error = null;
      const result = projectReducer(
        projectState,
        ProjectActions.initializeProjectSuccess({ projectId: 'PRJ01', project: projectEntity })
      );
      expect(result).toEqual(projectStateLocal);
    });

    it('initializeProject should have an error if failed', () => {
      const errorText = 'An error occurred!!!';
      const error: any = { errorText };
      const result = projectReducer(initialProjectState, ProjectActions.initializeProjectFailure({ error: errorText }));
      expect(result.error?.toString()).toBe(error.errorText);
      expect(result.loaded).toBeTruthy();
    });
  });
});

//Factory method to create a SupplyEntity
function createProject(projectId: string): Project {
  return {
    id: projectId,
    components: {},
  };
}

function createProjectState(projectId: string): ProjectState {
  return {
    projectId: projectId,
    project: createProject(projectId),
    loaded: false,
    calcsLoaded: false,
    refreshed: false,
    myProjectsLoaded: false,
  };
}
