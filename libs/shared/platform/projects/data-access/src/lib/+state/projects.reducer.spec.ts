import {
  AddressResponse,
  ProjectResponse,
  ProjectStatus,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import * as ProjectsActions from './projects.actions';
import { initialState, projectsReducer } from './projects.reducer';

describe('Projects Reducer', () => {
  describe('projectsEffectsInit', () => {
    it('should set missing properties to initial state, but not ones that already have values', () => {
      const action = ProjectsActions.projectsEffectsInit();

      const oldState = { ...initialState, selectedProjectId: 'selected-project-id' };
      delete oldState.filesAndFolders;
      const newState = projectsReducer(oldState, action);

      expect(newState.filesAndFolders).toEqual([]);
      expect(newState.selectedProjectId).toEqual('selected-project-id');
    });
  });

  describe('loadProjectsSuccess', () => {
    it('should set projects with projects result', () => {
      const projectsResponse = [
        {
          name: 'Project 1',
        },
      ] as ProjectResponse[];
      const action = ProjectsActions.loadProjectsSuccess({
        projects: projectsResponse,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual(expect.arrayContaining(projectsResponse));
      expect(newState.loaded).toEqual(true);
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

  describe('loadFullyLoadedProjectsSuccess', () => {
    it('should set projects with projects result', () => {
      const fullyLoadedProjects = [
        {
          name: 'Project 1',
        },
      ] as ProjectResponse[];
      const action = ProjectsActions.loadFullyLoadedProjectsSuccess({
        projects: fullyLoadedProjects,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual(fullyLoadedProjects);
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
      const action = ProjectsActions.createProjectSuccess({ name: 'project2', id: 'project2' } as ProjectResponse);
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(expect.arrayContaining([{ name: 'project2', id: 'project2' }]));
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
      expect(newState.selectedProjectId).toEqual('project2');
      expect(newState.selectedProject).toEqual({ name: 'project2', id: 'project2' } as ProjectResponse);
    });

    it('CreateProjectSuccess - Should add the project to the existing list of projects, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      initialState.projects = [{ name: 'project1', id: 'project1' }] as ProjectResponse[];
      initialState.projectStatus = ProjectStatus.Undefined;
      initialState.selectedProjectId = undefined;

      // Act
      const action = ProjectsActions.createProjectSuccess({ name: 'project2', id: 'project2' } as ProjectResponse);
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(
        expect.arrayContaining([
          { name: 'project1', id: 'project1' },
          { name: 'project2', id: 'project2' },
        ])
      );
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
      expect(newState.selectedProjectId).toEqual('project2');
      expect(newState.selectedProject).toEqual({ name: 'project2', id: 'project2' } as ProjectResponse);
    });

    it('createProjectSuccess - should reset the files and folders', () => {
      // Act
      const action = ProjectsActions.createProjectSuccess({ id: 'new-project-id' } as ProjectResponse);
      const newState = projectsReducer(
        {
          ...initialState,
          projects: [{ name: 'test', id: 'test' } as ProjectResponse] as ProjectResponse[],
          filesAndFolders: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        },
        action
      );

      // Assert
      expect(newState.filesAndFolders).toEqual([]);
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
      initialState.projects = [{ name: 'project1' }] as ProjectResponse[];
      initialState.projectStatus = ProjectStatus.Undefined;

      // Act
      const action = ProjectsActions.editProjectSuccess({ name: 'project2' } as ProjectResponse);
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(expect.arrayContaining([{ name: 'project2' }]));
      expect(newState.projectStatus).toEqual(ProjectStatus.EditProjectSuccess);
      expect(newState.selectedProject).toEqual({ name: 'project2' } as ProjectResponse);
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

    it('deleteProjectSuccess - Should remove the deleted item from the existing list of projects', () => {
      initialState.projects = initialState.projects = [
        { name: 'selected-project-name', id: 'selected-project-id' } as ProjectResponse,
        { name: 'project-name', id: 'project-id' } as ProjectResponse,
      ] as ProjectResponse[];
      initialState.projectStatus = ProjectStatus.Undefined;
      initialState.selectedProject = { name: 'selected-project-name', id: 'selected-project-id' } as ProjectResponse;
      initialState.selectedProjectId = 'selected-project-id';
      initialState.selectedProjectUsers = [
        { company: { id: 'selected-project-users-company-id' } as UserDetailsResponse },
      ] as UserDetailsResponse[];

      // Act
      const action = ProjectsActions.deleteProjectSuccess('selected-project-id');
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.projects).toEqual(
        expect.arrayContaining([{ name: 'project-name', id: 'project-id' } as ProjectResponse] as ProjectResponse[])
      );
      expect(newState.projectStatus).toEqual(ProjectStatus.DeleteProjectSuccess);
      expect(newState.selectedProject).toEqual(undefined);
      expect(newState.selectedProjectId).toEqual(undefined);
      expect(newState.selectedProjectUsers).toEqual(undefined);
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
      initialState.projects = [{ name: 'test', id: '123456' } as ProjectResponse];

      // Act
      const action = ProjectsActions.selectProject('123456');
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectId).toEqual('123456');
      expect(newState.selectedProject).toEqual({ name: 'test', id: '123456' } as ProjectResponse);
    });

    it('should reset the files and folders', () => {
      // Act
      const action = ProjectsActions.selectProject('123456');
      const newState = projectsReducer(
        {
          ...initialState,
          projects: [{ name: 'test', id: 'test' } as ProjectResponse] as ProjectResponse[],
          filesAndFolders: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        },
        action
      );

      // Assert
      expect(newState.filesAndFolders).toEqual([]);
    });
  });

  describe('resetSelectedProject', () => {
    it('should reset selected project and files and folders', () => {
      initialState.selectedProjectId = '123456';
      initialState.selectedProject = { name: 'test', id: '123456' } as ProjectResponse;

      // Act
      const action = ProjectsActions.resetSelectedProject();
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectId).toEqual(undefined);
      expect(newState.selectedProject).toEqual(undefined);
      expect(newState.filesAndFolders).toEqual([]);
    });
  });

  describe('setProjectWithoutAccess', () => {
    it('should set the selectedProjectId with selectedProject', () => {
      initialState.selectedProjectId = undefined;
      initialState.selectedProject = undefined;

      const expectedSelectedProject = {
        id: '123456',
        name: undefined,
        rootId: undefined,
        access: 'NO_ACCESS',
      } as ProjectResponse;

      const action = ProjectsActions.setProjectWithoutAccess('123456');
      const newState = projectsReducer(initialState, action);

      expect(newState.selectedProject).toEqual(expectedSelectedProject);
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
      expect(newState.selectedProjectUsers).toEqual(expect.arrayContaining(['asdf']));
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

  describe('getProjectSuccess', () => {
    it('should set a new project in state', () => {
      initialState.selectedProjectId = undefined;
      initialState.projects = [{ name: 'project-name-1', id: 'project-id-1' } as ProjectResponse] as ProjectResponse[];

      // Act
      const action = ProjectsActions.getProjectSuccess({
        project: { name: 'project-name-2', id: 'project-id-2' } as ProjectResponse,
      });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectId).toEqual('project-id-2');
      expect(newState.selectedProject).toEqual({ name: 'project-name-2', id: 'project-id-2' } as ProjectResponse);
      expect(newState.projects).toEqual([
        { name: 'project-name-1', id: 'project-id-1' } as ProjectResponse,
        { name: 'project-name-2', id: 'project-id-2' } as ProjectResponse,
      ]);
    });

    it('should set an existing project in state', () => {
      // if an existing property is not returned from the server then we retain it,
      // e.g. currentUserRole - see scenario of HON-25434

      initialState.selectedProjectId = undefined;
      initialState.projects = [
        { name: 'project-name', id: 'project-id', currentUserRole: 'ADMIN' } as ProjectResponse,
      ] as ProjectResponse[];

      // Act
      const action = ProjectsActions.getProjectSuccess({
        project: { name: 'project-name', id: 'project-id' } as ProjectResponse,
      });
      const newState = projectsReducer(initialState, action);

      // Assert
      expect(newState.selectedProjectId).toEqual('project-id');
      expect(newState.selectedProject).toEqual({
        name: 'project-name',
        id: 'project-id',
        currentUserRole: 'ADMIN',
      } as ProjectResponse);
      expect(newState.projects).toEqual([
        { name: 'project-name', id: 'project-id', currentUserRole: 'ADMIN' } as ProjectResponse,
      ]);
    });

    it('should reset the files and folders', () => {
      // Act
      const action = ProjectsActions.getProjectSuccess({ project: { id: 'new-project-id' } as ProjectResponse });
      const newState = projectsReducer(
        {
          ...initialState,
          projects: [{ name: 'test', id: 'test' } as ProjectResponse] as ProjectResponse[],
          filesAndFolders: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        },
        action
      );

      // Assert
      expect(newState.filesAndFolders).toEqual([]);
    });
  });

  describe('handleDeletedProject ', () => {
    it('should add the projectId to the deletedProjectsIds list', () => {
      initialState.deletedProjectsIds = ['id1', 'id2'];

      const action = ProjectsActions.handleDeletedProject('id3');
      const newState = projectsReducer(initialState, action);

      expect(newState.deletedProjectsIds).toEqual(['id1', 'id2', 'id3']);
    });

    it('should remove the projectId from projects list', () => {
      initialState.projects = [
        { name: 'project-name-1', id: 'id1' } as ProjectResponse,
        { name: 'project-name-2', id: 'id2' } as ProjectResponse,
      ] as ProjectResponse[];

      const action = ProjectsActions.handleDeletedProject('id2');
      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual([{ name: 'project-name-1', id: 'id1' } as ProjectResponse]);
    });

    it('should set the selectedProject and selectedProjectId with the selected project', () => {
      initialState.selectedProjectId = undefined;
      initialState.selectedProject = undefined;

      const expectedSelectedProject = {
        id: '123456',
        name: undefined,
        rootId: undefined,
        access: 'NO_ACCESS',
      } as ProjectResponse;

      const action = ProjectsActions.handleDeletedProject('123456');
      const newState = projectsReducer(initialState, action);

      expect(newState.selectedProject).toEqual(expectedSelectedProject);
      expect(newState.selectedProjectId).toEqual('123456');
    });

    it('should not add the projectId to the deletedProjectsIds list if it already is in the list', () => {
      initialState.deletedProjectsIds = ['id1', 'id2'];

      const action = ProjectsActions.handleDeletedProject('id2');
      const newState = projectsReducer(initialState, action);

      expect(newState.deletedProjectsIds).toEqual(['id1', 'id2']);
    });
  });

  describe('getFilesAndFoldersSuccess', () => {
    it('should do nothing if the files and folders are for a different project than the selected one', () => {
      // Act
      const action = ProjectsActions.getFilesAndFoldersSuccess({
        selectedProjectId: 'different-project-id',
        filesAndFolders: [
          { id: 'different-folder-id', nm: 'different-folder', tp: 'FOLDER' },
          { id: 'different-file-id', nm: 'different-file', tp: 'FILE' },
        ] as FSObject[],
      });
      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'selected-project-id',
          permissionDeniedProjectsIds: ['other-project-id'],
          filesAndFolders: [
            { id: 'selected-project-folder-id', nm: 'selected-project-folder', tp: 'FOLDER' },
            { id: 'selected-project-file-id', nm: 'selected-project-file', tp: 'FILE' },
          ] as FSObject[],
        },
        action
      );

      // Assert
      expect(newState.filesAndFolders).toEqual([
        { id: 'selected-project-folder-id', nm: 'selected-project-folder', tp: 'FOLDER' },
        { id: 'selected-project-file-id', nm: 'selected-project-file', tp: 'FILE' },
      ] as FSObject[]);
    });

    it('should set the files and folders', () => {
      // Act
      const action = ProjectsActions.getFilesAndFoldersSuccess({
        selectedProjectId: 'selected-project-id',
        filesAndFolders: [
          { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
          { id: 'file1-id', nm: 'file1', tp: 'FILE' },
        ] as FSObject[],
      });
      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'selected-project-id',
          permissionDeniedProjectsIds: ['other-project-id'],
          filesAndFolders: [],
        },
        action
      );

      // Assert
      expect(newState.filesAndFolders).toEqual([
        { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'file1-id', nm: 'file1', tp: 'FILE' },
      ]);

      // should retain other project id, we only know we have permissions for selected
      expect(newState.permissionDeniedProjectsIds).toEqual(['other-project-id']);
    });

    it('should reset permission denied for selected project', () => {
      // Act
      const action = ProjectsActions.getFilesAndFoldersSuccess({
        selectedProjectId: 'selected-project-id',
        filesAndFolders: [
          { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
          { id: 'file1-id', nm: 'file1', tp: 'FILE' },
        ] as FSObject[],
      });
      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'selected-project-id',
          permissionDeniedProjectsIds: ['selected-project-id', 'other-project-id'],
          filesAndFolders: [],
        },
        action
      );

      // Assert
      expect(newState.filesAndFolders).toEqual([
        { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'file1-id', nm: 'file1', tp: 'FILE' },
      ]);

      // should remove 'selected-project-id', we know we have permissions now
      expect(newState.permissionDeniedProjectsIds).toEqual(['other-project-id']);
    });
  });

  describe('getFilesAndFoldersFailure', () => {
    it('should retain project id as permission denied if error has code "PERMISSION_DENIED"', () => {
      const permissionDeniedProjectsIds = ['id1', 'id2'];

      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'id3',
          permissionDeniedProjectsIds,
        },
        ProjectsActions.getFilesAndFoldersFailure({
          error: { error: { errorcode: 'PERMISSION_DENIED' } },
        })
      );

      expect(newState.permissionDeniedProjectsIds).toEqual(['id1', 'id2', 'id3']);
    });

    it('should retain project id as permission denied if error has code "OBJECT_NOT_FOUND" because the project has been deleted in Connect', () => {
      const permissionDeniedProjectsIds = ['id1', 'id2'];

      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'id3',
          permissionDeniedProjectsIds,
        },
        ProjectsActions.getFilesAndFoldersFailure({
          error: { error: { errorcode: 'OBJECT_NOT_FOUND' } },
        })
      );

      expect(newState.permissionDeniedProjectsIds).toEqual(['id1', 'id2', 'id3']);
    });

    it('should not set a different "permissionDeniedProjectsIds" array, if the selected project is already remembered', () => {
      const permissionDeniedProjectsIds = ['id1', 'id2', 'id3'];

      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'id3',
          permissionDeniedProjectsIds,
        },
        ProjectsActions.getFilesAndFoldersFailure({
          error: { error: { errorcode: 'PERMISSION_DENIED' } },
        })
      );

      expect(newState.permissionDeniedProjectsIds).toBe(permissionDeniedProjectsIds);
      expect(newState.permissionDeniedProjectsIds).toEqual(['id1', 'id2', 'id3']);
    });

    it('should not throw if error is undefined', () => {
      const permissionDeniedProjectsIds = ['id1', 'id2', 'id3'];

      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'id3',
          permissionDeniedProjectsIds,
        },
        ProjectsActions.getFilesAndFoldersFailure({
          error: undefined,
        })
      );

      expect(newState.permissionDeniedProjectsIds).toBe(permissionDeniedProjectsIds);
    });

    it('should not throw if error.error is undefined', () => {
      const permissionDeniedProjectsIds = ['id1', 'id2', 'id3'];

      const newState = projectsReducer(
        {
          ...initialState,
          selectedProjectId: 'id3',
          permissionDeniedProjectsIds,
        },
        ProjectsActions.getFilesAndFoldersFailure({
          error: { error: undefined },
        })
      );

      expect(newState.permissionDeniedProjectsIds).toBe(permissionDeniedProjectsIds);
    });
  });

  describe('loadAddressSuccess', () => {
    it('should set the address with address result', () => {
      const addressResponse = {
        address: {
          address1: 'address',
          city: 'city',
          country: 'country',
          postalCode: 'postalCode',
        },
      } as AddressResponse;

      const action = ProjectsActions.loadAddressSuccess({
        addressResponse: addressResponse,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.address).toEqual(expect.objectContaining(addressResponse));
    });

    it('should set address to undefined if returned undefined', () => {
      const action = ProjectsActions.loadAddressFailure({
        errorMessage: 'error',
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.address).toEqual(undefined);
    });
  });

  describe('deleteAddressSuccess', () => {
    it('should set address to undefined when address was deleted', () => {
      const action = ProjectsActions.deleteAddressSuccess({
        uuid: 'uuid',
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.address).toEqual(undefined);
    });
  });
});
