import { projectsQuery } from './projects.selectors';
import { ProjectsState } from './projects.reducer';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';

describe('Projects Selectors', () => {
  let storeState: {
    projects: ProjectsState
  };

  const projectsArray = <any>[{name: 'Project 1'}, {name: 'Project 2'}];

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

  it('getProjectStatus should return the current Project status', () => {
    storeState.projects.projectStatus = ProjectStatus.CreateProjectSuccess
    const result = projectsQuery.getProjectStatus(storeState);
    expect(result).toEqual(ProjectStatus.CreateProjectSuccess);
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
