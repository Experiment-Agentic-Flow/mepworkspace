import { TestBed, inject, waitForAsync } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProjectTypeService } from './project-type.service';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ProjectConfig } from '../config/project.config';

const PROJECT_URI = 'http://service/projects';
const BASE_URL = `${PROJECT_URI}/projecttypes`;

describe(ProjectTypeService.name, () => {
  let subject: ProjectTypeService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: PROJECT_URI } }],
    });
    subject = TestBed.inject(ProjectTypeService);
  });

  afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
    backend.verify();
  }));

  describe('service initialization', () => {
    it('should be created when ProjectConfig is provided', () => {
      expect(subject).toBeTruthy();
      expect(subject).toBeInstanceOf(ProjectTypeService);
    });
  });

  describe('getAllProjectTypes', () => {
    it('should send GET request and return project types when called', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const mockProjectTypes: ProjectTypeDto[] = [
          { id: '1', name: 'commercial' } as ProjectTypeDto,
          { id: '2', name: 'residential' } as ProjectTypeDto,
        ];

        subject.getAllProjectTypes().subscribe((result) => {
          expect(result).toEqual(mockProjectTypes);
          expect(result.length).toBe(2);
          expect(result[0].id).toBe('1');
          expect(result[1].name).toBe('residential');
        });

        const req = backend.expectOne(`${BASE_URL}/`);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toBe(`${BASE_URL}/`);
        req.flush(mockProjectTypes);
      })
    ));

    it('should propagate error when getAllProjectTypes request fails with server error', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const errors: any[] = [];

        subject.getAllProjectTypes().subscribe({ error: (err) => errors.push(err) });

        const req = backend.expectOne(`${BASE_URL}/`);
        req.flush(null, { status: 500, statusText: 'Server Error' });

        expect(errors.length).toBe(1);
        expect(errors[0].status).toBe(500);
      })
    ));
  });

  describe('getHeaders', () => {
    it('should use the stored languageId as the Accept-Language header when present', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        localStorage.setItem('languageId', 'fr-FR');

        subject.getAllProjectTypes().subscribe();

        const req = backend.expectOne(`${BASE_URL}/`);
        req.flush([]);

        expect(req.request.headers.get('Accept-Language')).toBe('fr-FR');
        localStorage.removeItem('languageId');
      })
    ));
  });
});
