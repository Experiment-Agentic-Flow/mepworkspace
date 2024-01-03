import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { ProcurementProjectsService } from '../services/procurement-projects.service';
import { SxuiProcurementProjectsDataAccessModule } from "@hcworkspace/sxui/procurement-projects/data-access";
import { MockModule } from "ng-mocks";
import { PROCUREMENT_MANAGER_BASE_URI } from "@hcworkspace/shared/content/distributor/management/tokens";

describe('ProcurementProjectsService', () => {
  beforeEach(() => {
    const config: ProjectsConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        MockModule(
          SxuiProcurementProjectsDataAccessModule.forRoot(
            { jobContentURI: '', modelItemURI: '' }
          )
        )
      ],
      providers: [
        ProcurementProjectsService,
        { provide: ProjectsConfig, useFactory: () => config },
        { provide: PROCUREMENT_MANAGER_BASE_URI, useValue: '' },
      ],
    });
  });

  it('should be created', () => {
    const procurementProjectsService: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);
    expect(procurementProjectsService).toBeTruthy();
  });

  it('should get all of the projects', () => {
    const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
    config.extendedProjectsURI = 'http://projects.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

    subject.getAllProjects().subscribe();

    const request = httpTestingController.expectOne('http://projects.service/procurementprojects');
    expect(request.request.method).toEqual('GET');
  });

  describe('createProject', () => {
    it('should return the created project', () => {
      const createdProject = <any>{
        name: 'new project',
        id: '123456',
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.extendedProjectsURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

      const results = [];
      subject.createProject({ name: 'new project' }).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/procurementprojects');
      request.flush(createdProject);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(createdProject);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://projects.service/procurementprojects');
      expect(request.request.body).toEqual({ name: 'new project' });
    });
  });

  it('should get the specified project', () => {
    const project = <any>{
      name: 'project',
      id: '123456',
    };

    const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
    config.extendedProjectsURI = 'http://projects.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

    const results = [];
    subject.getProject('123456').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://projects.service/procurementprojects/123456');
    request.flush(project);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(project);

    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual('http://projects.service/procurementprojects/123456');
  });

  it('should assign the specified project', () => {
    const editedBom = <any>{
      bomId: 'bomId',
      projectId: 'projectId',
    };

    TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

    const results = [];
    subject.assignProject('bomId', 'projectId').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://contentprocurementmanager/v2/boms/bomId');
    request.flush(editedBom);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(editedBom);

    expect(request.request.method).toEqual('PATCH');
    expect(request.request.url).toEqual('http://contentprocurementmanager/v2/boms/bomId');
    expect(request.request.body).toEqual([{ op:'add', path:'/ProjectId', value: 'projectId' }]);
  });

  describe('addUsersToProject', () => {
    it('should invite the user to the specified project', () => {
      const invitedUser = <any>{
        user: 'test@com',
        id: '123456',
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.extendedProjectsURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

      const results = [];
      subject
        .addUsersToProject('123456', { email: 'test@com', role: 'ADMIN' })
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/project/123456/users');
      request.flush(invitedUser);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(invitedUser);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://projects.service/project/123456/users');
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
      config.extendedProjectsURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

      const results = [];
      subject.editProject({ name: 'edited project', id: '123456' }).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/procurementprojects');
      request.flush(editedProject);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(editedProject);

      expect(request.request.method).toEqual('PUT');
      expect(request.request.url).toEqual('http://projects.service/procurementprojects');
      expect(request.request.body).toEqual({ name: 'edited project', id: '123456' });
    });
  });

  describe('deleteProject', () => {
    it('should delete the project', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.extendedProjectsURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

      const results = [];
      subject.deleteProject('123456').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/procurementprojects/123456');
      request.flush('');

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual('');

      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual('http://projects.service/procurementprojects/123456');
    });
  });

  describe('getUsersConnectLicenses', () => {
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
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);

      const results = [];
      subject.getUsersConnectLicenses().subscribe((result) => results.push(result));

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
      config.extendedProjectsURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);
      const expectedProjectId = 'asdf42';
      const expectedURI = `http://projects.service/project/${expectedProjectId}/users`;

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
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);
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
      config.extendedProjectsURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);
      const expectedProjectId = 'asdf42';
      const expectedUserId = 'qwerty43';
      const expectedURI = `http://projects.service/project/${expectedProjectId}/users/${expectedUserId}`;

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
});
