import { projectsQuery } from './projects.selectors';
import { ProjectsState } from './projects.reducer';
import { ProjectStatus } from '@hcworkspace/shared/projects/model';

describe('Projects Selectors', () => {
  let storeState: {
    projects: ProjectsState;
  };

  const projectsArray = <any>[
    { id: 'test1', name: 'Project 1' },
    { id: 'test2', name: 'Project 2' },
  ];

  beforeEach(() => {
    storeState = {
      projects: {
        projects: projectsArray,
        isLoaded: false,
        projectStatus: ProjectStatus.Undefined,
        selectedProjectId: undefined,
        connectLicenseId: '',
        selectedProjectUsers: undefined,
      },
    };
  });

  it('getAllProjects should return the current projects', () => {
    const result = projectsQuery.getAllProjects(storeState);
    expect(result).toEqual(projectsArray);
  });

  it('getProjectStatus should return the current Project status', () => {
    storeState.projects.projectStatus = ProjectStatus.CreateProjectSuccess;
    const result = projectsQuery.getProjectStatus(storeState);
    expect(result).toEqual(ProjectStatus.CreateProjectSuccess);
  });

  it('getSelectedProjectId should return the selected project id', () => {
    storeState.projects.selectedProjectId = 'test';
    const result = projectsQuery.getSelectedProjectId(storeState);
    expect(result).toEqual('test');
  });

  it('getConnectLicenseId should return the current connect License Id', () => {
    storeState.projects.connectLicenseId = '123456';
    const result = projectsQuery.getConnectLicenseId(storeState);
    expect(result).toEqual('123456');
  });

  it('getSelectedProject should return the current selected project', () => {
    storeState.projects.selectedProjectId = 'test';
    const result = projectsQuery.getSelectedProject(storeState);
    expect(result).toEqual(projectsArray.find((project) => project.id === 'test'));
  });

  it('getSelectedProject should return undefined if no projects are found with given id', () => {
    storeState.projects.selectedProjectId = 'testNotFound';
    const result = projectsQuery.getSelectedProject(storeState);
    expect(result).toEqual(undefined);
  });

  it('getSelectedProject should return undefined if no projects are loaded', () => {
    storeState.projects.selectedProjectId = 'test';
    storeState.projects.projects = undefined;
    const result = projectsQuery.getSelectedProject(storeState);
    expect(result).toEqual(undefined);
  });

  it('getSelectedProjectUsers should return the selected project users', () => {
    storeState.projects.selectedProjectUsers = <any>['asdf'];
    const result = projectsQuery.getSelectedProjectUsers(storeState);
    expect(result).toEqual(<any>['asdf']);
  });

  it('getIsLoaded should return true', () => {
    storeState.projects.isLoaded = true;
    const result = projectsQuery.getIsLoaded(storeState);
    expect(result).toBeTruthy();
  });
});
