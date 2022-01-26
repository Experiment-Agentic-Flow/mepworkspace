import { initialState, projectsReducer, ProjectsState } from './projects.reducer';
import * as ProjectsActions from './projects.actions';
import { ProjectStatus } from '@hcworkspace/shared/projects/model';

describe('Projects Reducer', () => {
  describe('loadProjects', () => {
    it('should set isLoaded on false', () => {
      const state = {
        isLoaded: true,
      };

      const action = ProjectsActions.loadProjects({ accountId: 'accountID' });
      const newState = projectsReducer(<any>state, action);

      expect(newState.isLoaded).toBeFalsy();
    });
  });

  describe('loadProjectsSuccess', () => {
    it('should set projects with projects result', () => {
      const projectsResponse = [
        {
          name: 'Project 1',
        },
      ];
      const action = ProjectsActions.loadProjectsSuccess({
        projects: projectsResponse,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual(jasmine.arrayContaining(projectsResponse));
    });

    it('should set projects with projects result and isLoaded true', () => {
      const projectsResponse = [
        {
          name: 'Project 1',
        },
      ];
      const action = ProjectsActions.loadProjectsSuccess({
        projects: projectsResponse,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual(jasmine.arrayContaining(projectsResponse));
      expect(newState.isLoaded).toBeTruthy();
    });

    it('should set projects to an empty array if projects returned is undefined', () => {
      const projectsResponse = undefined;
      const action = ProjectsActions.loadProjectsSuccess({
        projects: projectsResponse,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual([]);
    });
  });

  describe('CreateProject', () => {
    it('CreateProject - should set the ProjectStatus to CreateProjectPending', () => {
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.createProject(<any>{ name: 'test project' });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectPending);
    });

    it('CreateProjectSuccess - Should add the project to an empty list if projects in state is undefined, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      initialState.projects = undefined;
      initialState.projectStatus = ProjectStatus.Undefined;
      initialState.selectedProjectId = undefined;

      // Act
      const action = ProjectsActions.createProjectSuccess(<any>{ name: 'project2', id: 'project2' });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(jasmine.arrayContaining([{ name: 'project2', id: 'project2' }]));
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
      expect(newState.selectedProjectId).toEqual('project2');
    });

    it('CreateProjectSuccess - Should add the project to the existing list of projects, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      initialState.projects = <any>[{ name: 'project1', id: 'project1' }];
      initialState.projectStatus = ProjectStatus.Undefined;
      initialState.selectedProjectId = undefined;

      // Act
      const action = ProjectsActions.createProjectSuccess(<any>{ name: 'project2', id: 'project2' });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(
        jasmine.arrayContaining([
          { name: 'project1', id: 'project1' },
          { name: 'project2', id: 'project2' },
        ])
      );
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
      expect(newState.selectedProjectId).toEqual('project2');
    });

    it('createProjectError - should set the ProjectStatus to CreateProjectFailed', () => {
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.createProjectError();
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectFailed);
    });
  });

  describe('EditProject', () => {
    it('EditProject - should set the ProjectStatus to EditProjectPending', () => {
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.editProject(<any>{ name: 'test project' });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.EditProjectPending);
    });

    it('EditProjectSuccess - Should update the existing list of projects and set ProjectStatus to EditProjectSuccess', () => {
      initialState.projects = <any>[{ name: 'project1' }];
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.editProjectSuccess(<any>{ name: 'project2' });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(jasmine.arrayContaining([{ name: 'project2' }]));
      expect(newState.projectStatus).toEqual(ProjectStatus.EditProjectSuccess);
    });

    it('editProjectError - should set the ProjectStatus to EditProjectFailed', () => {
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.editProjectError();
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.EditProjectFailed);
    });
  });

  describe('deleteProject', () => {
    it('deleteProject - should set the ProjectStatus to DeleteProjectPending', () => {
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.deleteProject('123456');
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.DeleteProjectPending);
    });

    it('deleteProjectSuccess - Should remove the deleted item from the existing list of projects and set ProjectStatus to DeleteProjectSuccess', () => {
      initialState.projects = <any>[
        { id: '123456', name: 'project1' },
        { id: '789415', name: 'project2' },
      ];
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.deleteProjectSuccess('123456');
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(jasmine.arrayContaining([{ id: '789415', name: 'project2' }]));
      expect(newState.projectStatus).toEqual(ProjectStatus.DeleteProjectSuccess);
    });

    it('deleteProjectError - should set the ProjectStatus to deleteProjectFailed', () => {
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.deleteProjectError();
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.DeleteProjectFailed);
    });

    it('deleteProjectFinished - should set the ProjectStatus to Undefined', () => {
      initialState.projectStatus = ProjectStatus.DeleteProjectPending;

      // Act
      const action = ProjectsActions.deleteProjectFinished();
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projectStatus).toEqual(ProjectStatus.Undefined);
    });
  });

  describe('setCustomersConnectLicenseIdSuccess', () => {
    it('should set the connectLicenseId', () => {
      initialState.connectLicenseId = undefined;

      // Act
      const action = ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId: '123456' });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.connectLicenseId).toEqual('123456');
    });
  });

  describe('selectProject', () => {
    it('should set the selectedProjectId', () => {
      initialState.selectedProjectId = undefined;

      // Act
      const action = ProjectsActions.selectProject('123456');
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectId).toEqual('123456');
    });
  });

  describe('loadUsersForProjectSuccess', () => {
    it('should set the selectedProjectUsers', () => {
      initialState.selectedProjectUsers = undefined;

      // Act
      const action = ProjectsActions.loadUsersForProjectSuccess({ users: <any>['asdf'] });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectUsers).toEqual(jasmine.arrayContaining(['asdf']));
    });
  });

  describe('clearSelectedProjectUsers', () => {
    it('should clear selected project users', () => {
      initialState.selectedProjectUsers = [];

      // Act
      const action = ProjectsActions.clearSelectedProjectUsers();
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectUsers).toBeUndefined();
    });
  });
});
