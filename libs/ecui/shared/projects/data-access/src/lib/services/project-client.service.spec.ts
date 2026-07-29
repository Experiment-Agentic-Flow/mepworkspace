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

  describe('getHeaders', () => {
    it('should use the stored languageId as the Accept-Language header when present', waitForAsync(
      inject([HttpTestingController], (backend: HttpTestingController) => {
        localStorage.setItem('languageId', 'fr-FR');

        subject.get().subscribe();

        const req = backend.expectOne(`${BASE_URL}/`);
        req.flush([]);

        expect(req.request.headers.get('Accept-Language')).toBe('fr-FR');
        expect(req.request.headers.get('Content-Type')).toBe('application/json');
        localStorage.removeItem('languageId');
      })
    ));
  });
});
