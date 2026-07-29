import { TestBed, inject, waitForAsync } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProjectViewService } from './project-view.service';
import { ProjectConfig } from '../config/project.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const PROJECT_URI = 'http://service/projects';
const BASE_URL = `${PROJECT_URI}/projectviews`;

describe(ProjectViewService.name, () => {
  let subject: ProjectViewService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: PROJECT_URI } }],
    });
    subject = TestBed.inject(ProjectViewService);
  });

  afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
    backend.verify();
  }));

  describe('service initialization', () => {
    it('should be created when ProjectConfig is provided', () => {
      expect(subject).toBeTruthy();
      expect(subject).toBeInstanceOf(ProjectViewService);
    });
  });

  describe('getForProject', () => {
    it('should send GET request to the forproject URL when a project id is provided', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const projectId = 'project-1';
        const mockData = [{ id: 'view-1' }] as any;

        subject.getForProject(projectId).subscribe((data) => {
          expect(data).toEqual(mockData);
        });

        const req = backend.expectOne(`${BASE_URL}/forproject/${projectId}`);
        expect(req.request.method).toBe('GET');
        req.flush(mockData);
      })
    ));

    it('should return an empty array without a request when project id is falsy', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        let result: unknown[];
        subject.getForProject('').subscribe((data) => (result = data));

        backend.expectNone(`${BASE_URL}/forproject/`);
        expect(result).toEqual([]);
      })
    ));
  });

  describe('add', () => {
    it('should send POST request with the view data when adding a new view', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const newView = { name: 'New View' };
        const mockResponse = { id: 'new-id', name: 'New View' };

        subject.add<typeof mockResponse>(newView as any).subscribe((data) => {
          expect(data).toEqual(mockResponse);
        });

        const req = backend.expectOne(`${BASE_URL}/`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(newView);
        req.flush(mockResponse);
      })
    ));
  });

  describe('update', () => {
    it('should send PATCH request with json patch body when updating a view', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'update-id';
        const patch = new JsonPatch();
        patch.replace('name', 'Updated View');
        const mockResponse = { id, name: 'Updated View' };

        subject.update<typeof mockResponse>(id, patch).subscribe((data) => {
          expect(data).toEqual(mockResponse);
        });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual(patch.items);
        req.flush(mockResponse);
      })
    ));
  });

  describe('delete', () => {
    it('should send DELETE request to the correct URL when deleting a view', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'delete-id';

        subject.delete(id).subscribe((result) => {
          expect(result).toBeTruthy();
        });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        expect(req.request.method).toBe('DELETE');
        req.flush(true);
      })
    ));
  });

  describe('getHeaders', () => {
    it('should use the stored languageId as the Accept-Language header when present', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        localStorage.setItem('languageId', 'fr-FR');

        subject.getForProject('project-1').subscribe();

        const req = backend.expectOne(`${BASE_URL}/forproject/project-1`);
        req.flush([]);

        expect(req.request.headers.get('Accept-Language')).toBe('fr-FR');
        localStorage.removeItem('languageId');
      })
    ));
  });
});
