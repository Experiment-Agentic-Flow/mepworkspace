import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { ProjectConfigurationService } from './project-configuration.service';
import { ProjectConfig } from '../config/project.config';

describe(ProjectConfigurationService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: 'http://service/projects' } }]
    })
  );

  it('should be created', () => {
    const service: ProjectConfigurationService = TestBed.inject(ProjectConfigurationService);
    expect(service).toBeTruthy();
  });
});
