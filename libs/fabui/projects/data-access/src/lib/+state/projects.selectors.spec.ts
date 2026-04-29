import { describe, expect, it } from '@jest/globals';
import { ProjectsState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('projectsQuery', () => {
  const mockState: ProjectsState = {
    tcProjects: [],
    projects: [
      {
        id: '1',
        name: 'Project One',
        startDate: '2024-01-01T00:00:00.000Z',
        status: 'in-progress',
        priority: 'high',
        description: 'Demo project',
        materialType: 'steel',
        projectType: 'HVAC',
        estimatedCompletion: '2024-02-01T00:00:00.000Z',
        jobsiteAddress: {
          city: 'Denver',
          stateProvince: 'CO',
        },
      },
    ],
    latestProjectColor: '#2E7D32',
    selectedProject: {
      id: '2',
      name: 'Selected Project',
      status: 'pending',
      priority: 'medium',
      materialType: 'aluminum',
    },
    selectedProjectLoading: false,
    totalProjectCount: 25,
    totalAssembliesCount: 5,
    totalActiveProjects: 10,
    totalAvgCompletion: 65,
    pagination: { totalItems: 25, pageIndex: 0, pageSize: 50 },
    loading: true,
    error: { message: 'boom' },
  };

  it('should select projects list', () => {
    expect(projectsQuery.getProjects.projector(mockState)).toEqual(mockState.projects);
  });

  it('should select latest project color', () => {
    expect(projectsQuery.getLatestProjectColor.projector(mockState)).toBe('#2E7D32');
  });

  it('should select total project count', () => {
    expect(projectsQuery.getTotalProjectCount.projector(mockState)).toBe(25);
  });

  it('should select total assemblies count', () => {
    expect(projectsQuery.getTotalAssembliesCount.projector(mockState)).toBe(5);
  });

  it('should select total active projects', () => {
    expect(projectsQuery.getTotalActiveProjects.projector(mockState)).toBe(10);
  });

  it('should select total average completion', () => {
    expect(projectsQuery.getTotalAvgCompletion.projector(mockState)).toBe(65);
  });

  it('should select selected project', () => {
    expect(projectsQuery.getSelectedProject.projector(mockState)).toEqual(mockState.selectedProject);
  });

  it('should select selected project loading flag', () => {
    expect(projectsQuery.getSelectedProjectLoading.projector(mockState)).toBe(false);
  });

  it('should select pagination metadata', () => {
    expect(projectsQuery.getPagination.projector(mockState)).toEqual({
      totalItems: 25,
      pageIndex: 0,
      pageSize: 50,
    });
  });

  it('should select loading flag', () => {
    expect(projectsQuery.getLoading.projector(mockState)).toBe(true);
  });

  it('should select error details', () => {
    expect(projectsQuery.getError.projector(mockState)).toEqual({ message: 'boom' });
  });
});
