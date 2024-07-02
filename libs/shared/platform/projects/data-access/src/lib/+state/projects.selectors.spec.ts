import { projectsQuery } from './projects.selectors';
import { ProjectsState } from './projects.reducer';
import { AddressResponse, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';

describe('Projects Selectors', () => {
  let storeState: {
    projects: ProjectsState;
  };

  const projectsArray = <any>[
    { id: 'test1', name: 'Project 1' },
    { id: 'test2', name: 'Project 2' },
  ];

  const address = {
    address: {
      address1: 'address',
      city: 'city',
      country: 'country',
      postalCode: 'postalCode',
    },
  } as AddressResponse;

  beforeEach(() => {
    storeState = {
      projects: {
        projects: projectsArray,
        projectStatus: ProjectStatus.Undefined,
        selectedProjectId: undefined,
        connectLicenseId: '',
        selectedProjectUsers: undefined,
        selectedProject: undefined,
        filesAndFolders: [],
        address: undefined,
        loaded: false,
        deletedProjectsIds: [],
        permissionDeniedProjectsIds: [],
      },
    };
  });

  it('getAllProjects should return the current projects', () => {
    const result = projectsQuery.getAllProjects(storeState);
    expect(result).toEqual(projectsArray);
  });

  it('getLoaded should return if the all projects are loaded', () => {
    storeState.projects.loaded = true;
    const result = projectsQuery.getLoaded(storeState);
    expect(result).toEqual(true);
  });

  it('getProjectStatus should return the current Project status', () => {
    storeState.projects.projectStatus = ProjectStatus.CreateProjectSuccess;
    const result = projectsQuery.getProjectStatus(storeState);
    expect(result).toEqual(ProjectStatus.CreateProjectSuccess);
  });

  it('getConnectLicenseId should return the current connect License Id', () => {
    storeState.projects.connectLicenseId = '123456';
    const result = projectsQuery.getConnectLicenseId(storeState);
    expect(result).toEqual('123456');
  });

  it('getSelectedProjectId should return the selected project id', () => {
    storeState.projects.selectedProjectId = 'test';
    const result = projectsQuery.getSelectedProjectId(storeState);
    expect(result).toEqual('test');
  });

  it('getFilesAndFolders should return the files and folders for the current project', () => {
    storeState.projects.filesAndFolders = [
      { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
      { id: 'file1-id', nm: 'file1', tp: 'FILE' },
    ] as FSObject[];

    const result = projectsQuery.getFilesAndFolders(storeState);

    expect(result).toEqual([
      { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
      { id: 'file1-id', nm: 'file1', tp: 'FILE' },
    ]);
  });

  it('getSelectedProject should return the current selected project', () => {
    storeState.projects.selectedProject = <any>{ test: 'test' };
    const result = projectsQuery.getSelectedProject(storeState);
    expect(result).toEqual(<any>{ test: 'test' });
  });

  it('getSelectedProjectUsers should return the selected project users', () => {
    storeState.projects.selectedProjectUsers = <any>['asdf'];
    const result = projectsQuery.getSelectedProjectUsers(storeState);
    expect(result).toEqual(<any>['asdf']);
  });

  it('getAddress should return the current address', () => {
    storeState.projects.address = address;

    const result = projectsQuery.getAddress(storeState);
    expect(result).toEqual(address);
  });

  it('getDeletedProjectsIds should return deletedProjectsIds', () => {
    const deletedProjects = ['id1', 'id2'];
    storeState.projects.deletedProjectsIds = deletedProjects;
    const result = projectsQuery.getDeletedProjectsIds(storeState);
    expect(result).toEqual(deletedProjects);
  });

  it('getDeletedProjectsIds should return deletedProjectsIds', () => {
    const permissionDeniedProjectsIds = ['id1', 'id2'];
    storeState.projects.permissionDeniedProjectsIds = permissionDeniedProjectsIds;

    const result = projectsQuery.getPermissionDeniedProjectsIds(storeState);

    expect(result).toEqual(permissionDeniedProjectsIds);
  });
});
