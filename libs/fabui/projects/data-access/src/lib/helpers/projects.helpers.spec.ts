import { Project } from '@hcworkspace/fabui/projects/models';
import { findProjectById } from './projects.helpers';

describe('findProjectById', () => {
  const mockProjects: Project[] = [
    { id: '1', name: 'Project One' } as Project,
    { id: '2', name: 'Project Two' } as Project,
    { id: '3', name: 'Project Three' } as Project,
  ];

  it('should return the project when a matching id is found', () => {
    const result = findProjectById(mockProjects, '2');

    expect(result).toBeDefined();
    expect(result?.id).toBe('2');
    expect(result?.name).toBe('Project Two');
  });

  it('should return undefined when no matching id is found', () => {
    const result = findProjectById(mockProjects, 'non-existent-id');

    expect(result).toBeUndefined();
  });

  it('should return undefined when searching in an empty array', () => {
    const result = findProjectById([], '1');

    expect(result).toBeUndefined();
  });

  it('should return the first matching project when there are duplicate ids', () => {
    const projectsWithDuplicates: Project[] = [
      { id: '1', name: 'First Project' } as Project,
      { id: '1', name: 'Duplicate Project' } as Project,
    ];

    const result = findProjectById(projectsWithDuplicates, '1');

    expect(result).toBeDefined();
    expect(result?.name).toBe('First Project');
  });

  it('should handle empty string id search', () => {
    const projectWithEmptyId: Project[] = [{ id: '', name: 'Empty ID Project' } as Project, ...mockProjects];

    const result = findProjectById(projectWithEmptyId, '');

    expect(result).toBeDefined();
    expect(result?.name).toBe('Empty ID Project');
  });
});
