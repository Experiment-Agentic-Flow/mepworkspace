import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { ProjectClientService } from './project-client.service';
import { ProjectConfig } from '../config/project.config';

describe(ProjectClientService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: 'http://service/projects' } }]
    })
  );

  it('should be created', () => {
    const service: ProjectClientService = TestBed.inject(ProjectClientService);
    expect(service).toBeTruthy();
  });
});
