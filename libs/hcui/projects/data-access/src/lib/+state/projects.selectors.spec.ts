import { projectsQuery, ProjectStatus } from './projects.selectors';
import { ProjectsState } from './projects.reducer';

describe('Projects Selectors', () => {
  let storeState: {
    projects: ProjectsState
  };

  const projectsArray = [{name: 'Project 1'}, {name: 'Project 2'}];

  beforeEach(() => {
    storeState = {
      projects: {
        projects: projectsArray,
        projectStatus: ProjectStatus.Undefined,
        selectedProjectId: undefined,
        connectLicenseId: ""
      }
    };
  });

  it('getAllProjects should return the current projects', () => {
    const result = projectsQuery.getAllProjects(storeState);
    expect(result).toEqual(projectsArray);
  });

  it('getCreateProjectStatus should return the current create Project status', () => {
    storeState.projects.projectStatus = ProjectStatus.CreateProjectSuccess
    const result = projectsQuery.getCreateProjectStatus(storeState);
    expect(result).toEqual(ProjectStatus.CreateProjectSuccess);
  });

  it('getEditProjectStatus should return the current edit Project status', () => {
    storeState.projects.projectStatus = ProjectStatus.EditProjectSuccess
    const result = projectsQuery.getEditProjectStatus(storeState);
    expect(result).toEqual(ProjectStatus.EditProjectSuccess);
  });

  it('getSelectedProjectId should return the selected project id', () => {
    storeState.projects.selectedProjectId = "test";
    const result = projectsQuery.getSelectedProjectId(storeState);
    expect(result).toEqual("test");
  });

  it('getConnectLicenseId should return the current connect License Id', () => {
    storeState.projects.connectLicenseId = "123456"
    const result = projectsQuery.getConnectLicenseId(storeState);
    expect(result).toEqual("123456");
  });
});
