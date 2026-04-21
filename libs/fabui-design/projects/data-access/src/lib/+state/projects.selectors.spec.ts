import { ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/projects/models';
import { projectsQuery } from './projects.selectors';
import { ProjectsState } from './projects.reducer';

describe('projectsQuery', () => {
  const mockState: ProjectsState = {
    projects: [
      {
        id: '1',
        name: 'Project One',
        startDate: '2024-01-01T00:00:00.000Z',
        location: 'Denver',
        status: ProjectStatus.Active,
        priority: ProjectPriority.High,
        description: 'Demo project',
        materialType: 'steel',
        budget: 1000,
        spent: 100,
        estimatedCompletion: '2024-02-01T00:00:00.000Z',
        completion: 20,
        teamSize: 5,
      },
    ],
    pagination: {
      pageIndex: 0,
      pageSize: 100,
      totalItems: 25,
      totalPages: 1,
      hasPrevious: false,
      hasNext: false,
    },
    stats: {
      totalActiveProjects: 10,
      totalAvgCompletion: 65,
    },
    loading: true,
    error: { message: 'boom' },
  };

  it('should select projects list', () => {
    expect(projectsQuery.getProjects.projector(mockState)).toEqual(mockState.projects);
  });

  it('should select pagination metadata', () => {
    expect(projectsQuery.getPagination.projector(mockState)).toEqual(mockState.pagination);
  });

  it('should select stats metadata', () => {
    expect(projectsQuery.getStats.projector(mockState)).toEqual(mockState.stats);
  });

  it('should select loading flag', () => {
    expect(projectsQuery.getLoading.projector(mockState)).toBe(true);
  });

  it('should select error details', () => {
    expect(projectsQuery.getError.projector(mockState)).toEqual({ message: 'boom' });
  });
});
