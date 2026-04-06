import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FSObject } from 'trimble-connect-sdk';

import { ProjectsConfig } from '../config/projectsConfig';
import { ProjectsService } from '../services/projects.service';
import { FileProcessingStatus, ValidFileProcessingFormats } from '@hcworkspace/shared/platform/projects/model';

describe('ProjectsService', () => {
  beforeEach(() => {
    const config: ProjectsConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProjectsService, { provide: ProjectsConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const projectsService: ProjectsService = TestBed.inject(ProjectsService);
    expect(projectsService).toBeTruthy();
  });

  describe('getAllProjects', () => {
    it('should get all of the projects (not fully loaded)', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      subject.getAllProjects().subscribe();

      const request = httpTestingController.expectOne('http://projects.service/projects?fullyLoaded=false');
      expect(request.request.method).toEqual('GET');
    });
  });

  describe('getFullyLoadedProjects', () => {
    it('should get all of the projects (not fully loaded)', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      subject.getFullyLoadedProjects().subscribe();

      const request = httpTestingController.expectOne('http://projects.service/projects?fullyLoaded=true');
      expect(request.request.method).toEqual('GET');
    });
  });

  describe('createProject', () => {
    it('should return the created project', () => {
      const createdProject = <any>{
        name: 'new project',
        id: '123456',
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.createProject({ name: 'new project' }).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects');
      request.flush(createdProject);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(createdProject);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://projects.service/projects');
      expect(request.request.body).toEqual({ name: 'new project' });
    });
  });

  it('should get the specified project', () => {
    const project = <any>{
      name: 'project',
      id: '123456',
    };

    const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
    config.connectURI = 'http://projects.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProjectsService = TestBed.inject(ProjectsService);

    const results = [];
    subject.getProject('123456').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://projects.service/projects/123456');
    request.flush(project);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(project);

    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual('http://projects.service/projects/123456');
  });

  describe('addUsersToProject', () => {
    it('should invite the user to the specified project', () => {
      const invitedUser = <any>{
        user: 'test@com',
        id: '123456',
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject
        .addUsersToProject('123456', { email: 'test@com', role: 'ADMIN' })
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects/123456/users');
      request.flush(invitedUser);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(invitedUser);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://projects.service/projects/123456/users');
      expect(request.request.body).toEqual({ email: 'test@com', role: 'ADMIN' });
    });
  });

  describe('editProject', () => {
    it('should return the edited project', () => {
      const editedProject = <any>{
        name: 'edited project',
        id: '123456',
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.editProject({ name: 'edited project', id: '123456' }).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects/123456');
      request.flush(editedProject);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(editedProject);

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.url).toEqual('http://projects.service/projects/123456');
      expect(request.request.body).toEqual({ name: 'edited project', id: '123456' });
    });
  });

  describe('deleteProject', () => {
    it('should delete the project', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.deleteProject('123456').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects/123456');
      request.flush('');

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual('');

      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual('http://projects.service/projects/123456');
    });
  });

  describe('getFilesAndFolders', () => {
    it('should return the licenses associated with the current user', () => {
      const filesAndFolders = [
        { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'file1-id', nm: 'file1', tp: 'FILE' },
      ] as FSObject[];
      const projectId = 'project-id';

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.getFilesAndFolders(projectId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(
        `http://projects.service/files/fs/snapshot?projectId=${projectId}`
      );
      request.flush(filesAndFolders);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(filesAndFolders);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://projects.service/files/fs/snapshot?projectId=${projectId}`);
    });
  });

  describe('getConnectLicenses', () => {
    it('should return the licenses associated with the currrent user', () => {
      const licenses = [
        { id: '564798', accounts: [{ accountId: 'ACC_248' }] },
        { id: '123456', accounts: [{ accountId: 'ACC_WRONG' }] },
        { id: '65121', accounts: [{ accountId: 'ACC_789' }] },
      ];

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';
      config.connectLicensesURI = 'http://licenses.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.getConnectLicenses().subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://licenses.service/users/licenses');
      request.flush(licenses);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(licenses);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual('http://licenses.service/users/licenses');
    });
  });

  describe('getUsersForProject', () => {
    it('should return the users for the current project', () => {
      const users = <any>[{ id: 'abc1' }, { id: 'def2' }, { id: 'ghi3' }];

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);
      const expectedProjectId = 'asdf42';
      const expectedURI = `http://projects.service/projects/${expectedProjectId}/users`;

      const results = [];
      subject.getUsersForProject(expectedProjectId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedURI);
      request.flush(users);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(users);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedURI);
    });
  });

  describe('getCurrentUserRoleForAllProjects', () => {
    it('should return the projects ids and the associated role for the current user', () => {
      const roles = <any>[
        { id: 'abc1', role: 'ADMIN' },
        { id: 'def2', role: 'ADMIN' },
        { id: 'ghi3', role: 'USER' },
      ];

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);
      const expectedProjectId = 'asdf42';
      const expectedURI = `http://projects.service/projects/me`;

      const results = [];
      subject.getCurrentUserRoleForAllProjects().subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedURI);
      request.flush(roles);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(roles);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedURI);
    });
  });

  describe('removeUserFromProject', () => {
    it('should remove specified user from specified project', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);
      const expectedProjectId = 'asdf42';
      const expectedUserId = 'qwerty43';
      const expectedURI = `http://projects.service/projects/${expectedProjectId}/users/${expectedUserId}`;

      const results = [];
      subject.removeUserFromProject(expectedProjectId, expectedUserId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedURI);
      request.flush('');

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual('');

      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(expectedURI);
    });
  });

  describe('getFileProcessingStatus', () => {
    it('should make a call to the expected endpoint and return fileId in response in addition to the status', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);
      const expectedFileId = 'fileId123';
      const expectedFormat: ValidFileProcessingFormats = 'pdf';
      const expectedURI = `http://projects.service/files/fileId123/status?format=pdf`;
      const expectedStatus = 98;

      const results = [];
      subject.getFileProcessingStatus(expectedFileId, expectedFormat).subscribe((result) => results.push(result));
      const request = httpTestingController.expectOne(expectedURI);
      request.flush({ status: expectedStatus });

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual({ fileId: expectedFileId, status: expectedStatus } as FileProcessingStatus);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedURI);
    });
  });

  describe('getFileVersions', () => {
    it('should return the versions for the specified file', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);
      const expectedFileId = 'fileId123';
      const expectedURI = `http://projects.service/files/${expectedFileId}/versions`;
      const expectedVersions = [
        { id: expectedFileId, versionId: 'v1', name: 'file.ifc', revision: 1 },
        { id: expectedFileId, versionId: 'v2', name: 'file.ifc', revision: 2 },
      ];

      const results = [];
      subject.getFileVersions(expectedFileId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedURI);
      request.flush(expectedVersions);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedVersions);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedURI);
    });
  });
});
