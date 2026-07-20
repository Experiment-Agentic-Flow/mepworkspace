import { TestBed, inject, waitForAsync } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProjectClientService } from './project-client.service';
import { ProjectConfig } from '../config/project.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const PROJECT_URI = 'http://service/projects';
const BASE_URL = `${PROJECT_URI}/projectclients`;

describe(ProjectClientService.name, () => {
  let subject: ProjectClientService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: ProjectConfig, useValue: { projectURI: PROJECT_URI } }],
    });
    subject = TestBed.inject(ProjectClientService);
  });

  afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
    backend.verify();
  }));

  describe('service initialization', () => {
    it('should be created when ProjectConfig is provided', () => {
      expect(subject).toBeTruthy();
      expect(subject).toBeInstanceOf(ProjectClientService);
    });
  });

  describe('get', () => {
    it('should send GET request to the projectclients URL when retrieving all clients', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const mockData = [{ id: '1', name: 'Client A' }];

        subject.get<typeof mockData>().subscribe((data) => {
          expect(data).toEqual(mockData);
          expect(data.length).toBe(1);
        });

        const req = backend.expectOne(`${BASE_URL}/`);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toBe(`${BASE_URL}/`);
        req.flush(mockData);
      })
    ));

    it('should propagate error when get request fails with server error', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const errors: any[] = [];
        subject.get().subscribe({ error: (err) => errors.push(err) });

        const req = backend.expectOne(`${BASE_URL}/`);
        req.flush(null, { status: 500, statusText: 'Server Error' });

        expect(errors.length).toBe(1);
        expect(errors[0].status).toBe(500);
      })
    ));
  });

  describe('getById', () => {
    it('should send GET request to the correct URL when retrieving a client by id', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'abc123';
        const mockData = { id, name: 'Client A' };

        subject.getById<typeof mockData>(id).subscribe((data) => {
          expect(data).toEqual(mockData);
          expect(data.id).toBe(id);
        });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        expect(req.request.method).toBe('GET');
        req.flush(mockData);
      })
    ));

    it('should propagate error when getById request fails with not found error', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'missing-id';
        const errors: any[] = [];
        subject.getById(id).subscribe({ error: (err) => errors.push(err) });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        req.flush(null, { status: 404, statusText: 'Not Found' });

        expect(errors.length).toBe(1);
        expect(errors[0].status).toBe(404);
      })
    ));
  });

  describe('getDeleted', () => {
    it('should send GET request to the deleted URL when retrieving deleted clients', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const mockData = [{ id: '2', name: 'Deleted Client' }];

        subject.getDeleted<typeof mockData>().subscribe((data) => {
          expect(data).toEqual(mockData);
        });

        const req = backend.expectOne(`${BASE_URL}/deleted`);
        expect(req.request.method).toBe('GET');
        req.flush(mockData);
      })
    ));
  });

  describe('add', () => {
    it('should send POST request with the client data when adding a new client', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const newClient = { name: 'New Client' };
        const mockResponse = { id: 'new-id', name: 'New Client' };

        subject.add<typeof mockResponse>(newClient).subscribe((data) => {
          expect(data).toEqual(mockResponse);
          expect(data.id).toBe('new-id');
        });

        const req = backend.expectOne(`${BASE_URL}/`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(newClient);
        req.flush(mockResponse);
      })
    ));

    it('should propagate error when add request fails with server error', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const errors: any[] = [];
        subject.add({ name: 'Test' }).subscribe({ error: (err) => errors.push(err) });

        const req = backend.expectOne(`${BASE_URL}/`);
        req.flush(null, { status: 500, statusText: 'Server Error' });

        expect(errors.length).toBe(1);
        expect(errors[0].status).toBe(500);
      })
    ));
  });

  describe('update', () => {
    it('should send PATCH request with json patch body when updating a client', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'update-id';
        const patch = new JsonPatch();
        patch.replace('name', 'Updated Client');
        const mockResponse = { id, name: 'Updated Client' };

        subject.update<typeof mockResponse>(id, patch).subscribe((data) => {
          expect(data).toEqual(mockResponse);
        });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual(patch.items);
        req.flush(mockResponse);
      })
    ));

    it('should propagate error when update request fails with server error', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'update-id';
        const patch = new JsonPatch();
        patch.replace('name', 'Updated Name');
        const errors: any[] = [];

        subject.update(id, patch).subscribe({ error: (err) => errors.push(err) });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        req.flush(null, { status: 500, statusText: 'Server Error' });

        expect(errors.length).toBe(1);
        expect(errors[0].status).toBe(500);
      })
    ));
  });

  describe('delete', () => {
    it('should send DELETE request to the correct URL when deleting a client', waitForAsync(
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

    it('should propagate error when delete request fails with server error', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'delete-id';
        const errors: any[] = [];

        subject.delete(id).subscribe({ error: (err) => errors.push(err) });

        const req = backend.expectOne(`${BASE_URL}/${id}`);
        req.flush(null, { status: 500, statusText: 'Server Error' });

        expect(errors.length).toBe(1);
        expect(errors[0].status).toBe(500);
      })
    ));
  });

  describe('restore', () => {
    it('should send GET request to the restore URL when restoring a client', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        const id = 'restore-id';
        const mockResponse = { id, name: 'Restored Client' };

        subject.restore<typeof mockResponse>(id).subscribe((data) => {
          expect(data).toEqual(mockResponse);
        });

        const req = backend.expectOne(`${BASE_URL}/${id}/restore`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
      })
    ));
  });

  describe('getHeaders', () => {
    it('should return headers with Accept-Language from localStorage when languageId is set', () => {
      localStorage.setItem('languageId', 'fr-FR');

      const headers = subject.getHeaders;

      expect(headers.get('Accept-Language')).toBe('fr-FR');
      expect(headers.get('Content-Type')).toBe('application/json');
      localStorage.removeItem('languageId');
    });

    it('should return default Accept-Language header when languageId is not set in localStorage', () => {
      localStorage.removeItem('languageId');

      const headers = subject.getHeaders;

      expect(headers.get('Accept-Language')).toBe('en-US');
      expect(headers.get('Content-Type')).toBe('application/json');
    });
  });
});
