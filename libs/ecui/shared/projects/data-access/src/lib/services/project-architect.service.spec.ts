import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { ProjectArchitectService } from './project-architect.service';
import { ProjectConfig } from '../config/project.config';

describe(ProjectArchitectService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: 'http://service/projects' } }]
    })
  );

  it('should be created', () => {
    const service: ProjectArchitectService = TestBed.inject(ProjectArchitectService);
    expect(service).toBeTruthy();
  });
});
