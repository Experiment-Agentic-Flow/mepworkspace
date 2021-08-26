import { projectsQuery } from './projects.selectors';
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
        projects: projectsArray
      }
    };
  });

  it('getAllProjects should return the current projects', () => {
    const result = projectsQuery.getAllProjects(storeState);
    expect(result).toEqual(projectsArray);
  });
});
