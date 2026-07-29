import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

import { ProjectService } from './project.service';
import { ProjectConfig } from '../config/project.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const config: ProjectConfig = <any>{ projectURI: 'https://dev-projectTest' };

describe(ProjectService.name, () => {
  let subject: ProjectService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: ProjectConfig, useValue: config }],
    });
    subject = TestBed.inject(ProjectService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('service creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('getAllProjects', () => {
    it('should return all projects when called', () => {
      const mockProjects = [
        { id: '1', name: 'Project A' },
        { id: '2', name: 'Project B' },
      ];
      let results: any;

      subject.getAllProjects().subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/`);
      testRequest.flush(mockProjects);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/`);
      expect(results).toEqual(mockProjects);
      expect(results.length).toBe(2);
    });

    it('should return empty array when no projects exist', () => {
      let results: any;

      subject.getAllProjects().subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/`);
      testRequest.flush([]);

      expect(testRequest.request.method).toEqual('GET');
      expect(results).toEqual([]);
      expect(results.length).toBe(0);
    });
  });

  describe('getById', () => {
    it('should return a single project when called with project id', () => {
      const id = 'project-123';
      const mockProject = { id, name: 'Project A' };
      let results: any;

      subject.getById(id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}`);
      testRequest.flush(mockProject);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}`);
      expect(results).toEqual(mockProject);
    });
  });

  describe('update', () => {
    it('should PATCH the project with the provided patch when called', () => {
      const id = 'project-123';
      const patch = new JsonPatch();
      patch.replace('name', 'renamed');

      subject.update(id, patch).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}`);
      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual(patch.items);
      testRequest.flush({ id });
    });
  });

  describe('delete', () => {
    it('should send a DELETE request and return the result when called with project id', () => {
      const id = 'project-123';
      let result: boolean;

      subject.delete(id).subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}`);
      expect(result).toBe(true);
    });
  });

  describe('getConfigAndProjects', () => {
    it('should return combined config and projects when called', () => {
      const mockData = { config: { key: 'value' }, projects: [{ id: '1' }] };
      let results: any;

      subject.getConfigAndProjects().subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/configprojects`);
      testRequest.flush(mockData);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/configprojects`);
      expect(results).toEqual(mockData);
    });
  });

  describe('getConnectLicenses', () => {
    it('should return connect licenses when called', () => {
      const mockLicenses = [
        { id: 'lic-1', type: 'standard' },
        { id: 'lic-2', type: 'premium' },
      ];
      let results: any;

      subject.getConnectLicenses().subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/connectlicenses`);
      testRequest.flush(mockLicenses);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/connectlicenses`);
      expect(results).toEqual(mockLicenses);
      expect(results.length).toBe(2);
    });
  });

  describe('create', () => {
    it('should create a project when called with form data', () => {
      const mockProject = { id: 'new-project-id', name: 'New Project' };
      const formData = new FormData();
      formData.append('name', 'New Project');
      let results: any;

      subject.create(formData).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/create`);
      testRequest.flush(mockProject);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/create`);
      expect(results).toEqual(mockProject);
    });
  });

  describe('getThumbnail', () => {
    it('should return thumbnail blob when called with project id', () => {
      const id = 'project-123';
      const mockBlob = new Blob(['image data'], { type: 'image/png' });
      let results: any;

      subject.getThumbnail(id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/thumbnail`);
      testRequest.flush(mockBlob);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}/thumbnail`);
      expect(results).toBeDefined();
    });
  });

  describe('setThumbnail', () => {
    it('should upload thumbnail when called with project id and form data', () => {
      const id = 'project-123';
      const formData = new FormData();
      formData.append('thumbnail', new Blob(['image'], { type: 'image/png' }), 'thumb.png');
      const mockResponse = { success: true };
      let results: any;

      subject.setThumbnail(id, formData).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/setthumbnail`);
      testRequest.flush(mockResponse);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}/setthumbnail`);
      expect(results).toEqual(mockResponse);
    });
  });

  describe('getDetails', () => {
    it('should return project details when called with project id', () => {
      const id = 'project-123';
      const mockDetails = { id, name: 'My Project', description: 'A test project', createdAt: '2024-01-01' };
      let results: any;

      subject.getDetails(id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/details`);
      testRequest.flush(mockDetails);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}/details`);
      expect(results).toEqual(mockDetails);
    });
  });

  describe('getMembers', () => {
    it('should return project members when called with project id', () => {
      const id = 'project-123';
      const mockMembers = [
        { userId: 'u1', email: 'alice@example.com', role: 'ADMIN' },
        { userId: 'u2', email: 'bob@example.com', role: 'MEMBER' },
      ];
      let results: any;

      subject.getMembers(id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/members`);
      testRequest.flush(mockMembers);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}/members`);
      expect(results).toEqual(mockMembers);
      expect(results.length).toBe(2);
    });
  });

  describe('inviteMember', () => {
    it('should send invite when called with project id and email', () => {
      const id = 'project-123';
      const email = 'newmember@example.com';
      const mockResponse = { invited: true };
      let results: any;

      subject.inviteMember(id, email).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.projectURI}/projects/${id}/invitemember?email=${email}`
      );
      testRequest.flush(mockResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}/invitemember?email=${email}`);
      expect(results).toEqual(mockResponse);
    });
  });

  describe('removeMember', () => {
    it('should remove member when called with project id and user id', () => {
      const id = 'project-123';
      const userId = 'user-456';
      const mockResponse = { removed: true };
      let results: any;

      subject.removeMember(id, userId).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.projectURI}/projects/${id}/removemember?userId=${userId}`
      );
      testRequest.flush(mockResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/${id}/removemember?userId=${userId}`);
      expect(results).toEqual(mockResponse);
    });
  });

  describe('changeRole', () => {
    it('should change member role when called with project id, user id, and role', () => {
      const id = 'project-123';
      const userId = 'user-456';
      const role = 'ADMIN';
      const mockResponse = { updated: true, role };
      let results: any;

      subject.changeRole(id, userId, role).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.projectURI}/projects/${id}/changerole?userId=${userId}&role=${role}`
      );
      testRequest.flush(mockResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        `${config.projectURI}/projects/${id}/changerole?userId=${userId}&role=${role}`
      );
      expect(results).toEqual(mockResponse);
      expect(results.role).toEqual(role);
    });
  });

  describe('getHeaders', () => {
    it('should use the stored languageId as the Accept-Language header when present', () => {
      localStorage.setItem('languageId', 'fr-FR');

      subject.getAllProjects().subscribe();

      const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/`);
      testRequest.flush([]);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('fr-FR');
      localStorage.removeItem('languageId');
    });
  });
});
