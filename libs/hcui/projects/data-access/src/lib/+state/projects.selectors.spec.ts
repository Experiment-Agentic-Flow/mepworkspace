import { projectsQuery, ProjectStatus } from './projects.selectors';
import { DiscriminatorIndustry, Tier, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { ProjectsState } from './projects.reducer';
import { using } from 'jasmine-test-cases';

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

  it('getConnectLicenseId should return the current connect License Id', () => {
    storeState.projects.connectLicenseId = "123456"
    const result = projectsQuery.getConnectLicenseId(storeState);
    expect(result).toEqual("123456");
  });
});
