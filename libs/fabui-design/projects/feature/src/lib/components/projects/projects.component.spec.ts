import { projectMatchesSearch } from './projects-search.util';

describe('ProjectsComponent search helpers', () => {
  it('should safely handle nullish project fields during search', () => {
    const project = {
      id: 'P1',
      name: 'Alpha Project',
      location: null,
      description: undefined,
      tags: null,
    } as any;

    expect(() => projectMatchesSearch(project, 'alpha')).not.toThrow();
    expect(projectMatchesSearch(project, 'alpha')).toBe(true);
    expect(projectMatchesSearch(project, 'zzz')).toBe(false);
  });

  it('should match tags and optional fields case-insensitively', () => {
    const project = {
      id: 'P2',
      name: 'Beta',
      tags: ['HighPriority', 'Steel'],
      company: 'Acme Fabrication',
    } as any;

    expect(projectMatchesSearch(project, 'highpriority')).toBe(true);
    expect(projectMatchesSearch(project, 'acme')).toBe(true);
    expect(projectMatchesSearch(project, 'concrete')).toBe(false);
  });
});
