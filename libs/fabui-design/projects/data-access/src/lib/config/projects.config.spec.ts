import { ProjectsDataAccessConfig } from './projects.config';

describe('ProjectsDataAccessConfig', () => {
  it('should instantiate with empty apiUrl by default', () => {
    const config = new ProjectsDataAccessConfig();
    expect(config.apiUrl).toBe('');
  });

  it('should allow setting apiUrl', () => {
    const config = new ProjectsDataAccessConfig();
    config.apiUrl = 'https://api.example.com';
    expect(config.apiUrl).toBe('https://api.example.com');
  });
});
