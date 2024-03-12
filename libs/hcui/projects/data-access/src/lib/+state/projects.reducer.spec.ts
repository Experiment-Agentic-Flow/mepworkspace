import * as HcuiProjectsActions from './projects.actions';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { HcuiProjectsState, reducer } from './projects.reducer';

describe('Projects Reducer', () => {
  describe('CreateProjectFromEstimateCreationSuccess ', () => {
    it('Should add the project to an empty list if projects in state is undefined, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      const initialState = {
        projects: undefined,
        projectStatus: ProjectStatus.Undefined,
      };

      // Act
      const action = HcuiProjectsActions.createProjectFromEstimateCreationSuccess(<any>{
        name: 'project2',
        id: 'project2',
      });
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.projects).toEqual(<any>[{ name: 'project2', id: 'project2' }]);
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
    });

    it('Should add the project to the existing list of projects, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      const initialState = {
        projects: [{ name: 'project1', id: 'project1' }],
        projectStatus: ProjectStatus.Undefined,
      };

      // Act
      const action = HcuiProjectsActions.createProjectFromEstimateCreationSuccess(<any>{
        name: 'project2',
        id: 'project2',
      });
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.projects).toEqual(
        jasmine.arrayContaining([
          { name: 'project1', id: 'project1' },
          { name: 'project2', id: 'project2' },
        ])
      );
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
    });
  });

  describe('getProject ', () => {
    it('should set isProjectDeleted on false', () => {
      const initialState = {
        isProjectDeleted: true,
      } as HcuiProjectsState;

      const action = ProjectsActions.getProject('id');
      const newState = reducer(initialState, action);

      expect(newState.isProjectDeleted).toBeFalse();
    });
  });

  describe('getProjectFailure ', () => {
    it('should set hasProjectDeletedError on true if PROJECT_DELETED error is received when retrieving the project from Connect', () => {
      const initialState = {
        hasProjectDeletedError: false,
      } as HcuiProjectsState;

      const action = ProjectsActions.getProjectFailure({ errorMessage: { error: { errorcode: 'PROJECT_DELETED' } } });
      const newState = reducer(initialState, action);

      expect(newState.hasProjectDeletedError).toBeTrue();
    });

    it('should set hasProjectDeletedError on false if other error than PROJECT_DELETED is received when retrieving the project from Connect', () => {
      const initialState = {
        hasProjectDeletedError: true,
      } as HcuiProjectsState;

      const action = ProjectsActions.getProjectFailure({
        errorMessage: { error: { errorcode: 'USER_NOT_IN_PROJECT' } },
      });
      const newState = reducer(initialState, action);

      expect(newState.hasProjectDeletedError).toBeFalse();
    });
  });

  describe('setProjectDeletedError ', () => {
    [true, false].forEach((isProjectDeleted) => {
      it(`should set isProjectDeleted on  ${isProjectDeleted}`, () => {
        const initialState = {
          isProjectDeleted: !isProjectDeleted,
        } as HcuiProjectsState;

        const action = HcuiProjectsActions.setProjectDeletedError(isProjectDeleted);
        const newState = reducer(initialState, action);

        expect(newState.isProjectDeleted).toBe(isProjectDeleted);
      });
    });
  });

  describe('resetSelectedProject ', () => {
    it('should set isProjectDeleted and hasProjectDeletedError on false', () => {
      const initialState = {
        isProjectDeleted: true,
        hasProjectDeletedError: true,
      } as HcuiProjectsState;

      const action = ProjectsActions.resetSelectedProject();
      const newState = reducer(initialState, action);

      expect(newState.isProjectDeleted).toBeFalse();
      expect(newState.hasProjectDeletedError).toBeFalse();
    });
  });
});
