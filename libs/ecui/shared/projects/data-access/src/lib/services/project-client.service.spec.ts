import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { ProjectClientService } from './project-client.service';
import { ProjectConfig } from '../config/project.config';

describe('ProjectClientService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: 'http://service/projects' } }]
    })
  );
  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: ProjectClientService = TestBed.inject(ProjectClientService);
      expect(service).toBeTruthy();
    });
  });
});
