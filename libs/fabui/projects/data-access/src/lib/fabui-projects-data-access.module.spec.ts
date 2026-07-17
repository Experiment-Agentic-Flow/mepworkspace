import { ProjectsDataAccessConfig } from './config/projects.config';
import { FabuiProjectsDataAccessModule } from './fabui-projects-data-access.module';

describe('FabuiProjectsDataAccessModule', () => {
  it('should expose forRoot configuration', () => {
    const config = { corsaApiUrl: '/api' } as ProjectsDataAccessConfig;
    const result = FabuiProjectsDataAccessModule.forRoot(config);

    expect(result.ngModule).toBe(FabuiProjectsDataAccessModule);
    expect(result.providers).toEqual([{ provide: ProjectsDataAccessConfig, useValue: config }]);
  });
});
