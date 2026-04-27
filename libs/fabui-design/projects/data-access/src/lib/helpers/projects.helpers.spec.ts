import { Project } from '@hcworkspace/fabui-design/projects/models';
import { findProjectById, findProjectBySlug, projectNameToSlug } from './projects.helpers';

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

describe('projectNameToSlug', () => {
  it('should convert project name to lowercase hyphenated slug', () => {
    expect(projectNameToSlug('Alpha Building - Chicago Office')).toBe('alpha-building-chicago-office');
  });

  it('should replace non-alphanumeric characters with hyphens', () => {
    expect(projectNameToSlug('Project #1 & Phase 2!')).toBe('project-1-phase-2');
  });

  it('should remove leading and trailing hyphens', () => {
    expect(projectNameToSlug('---My Project---')).toBe('my-project');
  });

  it('should handle single word names', () => {
    expect(projectNameToSlug('Alpha')).toBe('alpha');
  });
});

describe('findProjectBySlug', () => {
  const mockProjects: Project[] = [
    { id: '1', name: 'Alpha Building' } as Project,
    { id: '2', name: 'Beta Structure' } as Project,
  ];

  it('should return the project matching the slug', () => {
    const result = findProjectBySlug(mockProjects, 'alpha-building');
    expect(result?.id).toBe('1');
  });

  it('should return undefined when no project matches the slug', () => {
    const result = findProjectBySlug(mockProjects, 'gamma-tower');
    expect(result).toBeUndefined();
  });
});
