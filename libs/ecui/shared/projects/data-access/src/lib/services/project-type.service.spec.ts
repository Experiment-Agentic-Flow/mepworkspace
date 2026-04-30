import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { ProjectTypeService } from './project-type.service';
import { ProjectTypeDto } from '../models/dto/project-type';
import { of } from 'rxjs';
import { ProjectConfig } from '../config/project.config';

describe('ProjectTypeService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: 'http://service/projects' } }]
    })
  );

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: ProjectTypeService = TestBed.inject(ProjectTypeService);
      expect(service).toBeTruthy();
    });
  });

  describe('getAllProjectTypes', () => {
    it('should return project types', () => {
      const service: ProjectTypeService = TestBed.inject(ProjectTypeService);
      const projectTypes = [{ id: '1', name: 'commercial' } as ProjectTypeDto];
      jest.spyOn(service, 'get').mockReturnValue(of(projectTypes) as any);
      service.getAllProjectTypes().subscribe(result => {
        expect(result).toBe(projectTypes);
      });
    });
  });
});
