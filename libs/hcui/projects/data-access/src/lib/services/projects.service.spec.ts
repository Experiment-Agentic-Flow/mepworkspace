import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ProjectsConfig } from '../config/projectsConfig';
import { ProjectsService } from '../services/projects.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('ProjectsService', () => {

    beforeEach(() =>{
        const config: ProjectsConfig = <any>{};

      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule],
        providers: [
          ProjectsService,
          { provide: ProjectsConfig, useFactory: () => config }
        ]
      })
    });

    it('should be created', () => {
      const projectsService: ProjectsService = TestBed.inject(ProjectsService);
      expect(projectsService).toBeTruthy();
    });

    it('should get all of the projects', () => {
        const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
        config.connectURI = 'http://projects.service';

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: ProjectsService = TestBed.inject(ProjectsService);

        subject.getAllProjects().subscribe();

        const request = httpTestingController.expectOne('http://projects.service/projects');
        expect(request.request.method).toEqual('GET');
    });


    it('should set isAlive on false when ngOnDestroy is called', () => {
        const projectsService: ProjectsService = TestBed.inject(ProjectsService);

        projectsService.ngOnDestroy();

        expect(projectsService.isAlive).toEqual(false);
    });

    describe('createProject', () => {
      it('should return the created project', () => {
        const createdProject = <any>{
          name: "new project",
          id: "123456"
        };

        const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
        config.connectURI = 'http://projects.service';

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: ProjectsService = TestBed.inject(ProjectsService);

        const results = [];
        subject.createProject({name: "new project"}).subscribe(result => results.push(result));

        const request = httpTestingController.expectOne('http://projects.service/projects');
        request.flush(createdProject);

        expect(results.length).toEqual(1);
        expect(results[0]).toEqual(createdProject);

        expect(request.request.method).toEqual('POST');
        expect(request.request.url).toEqual('http://projects.service/projects');
        expect(request.request.body).toEqual({name: "new project"});
    });
  });

  describe('addUsersToProject', () => {
    it('should invite the user to the specified project', () => {
      const invitedUser = <any>{
        user: "test@com",
        id: "123456"
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.addUsersToProject("123456",{email:"test@com", role: "ADMIN"} ).subscribe(result => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects/123456/users');
      request.flush(invitedUser);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(invitedUser);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://projects.service/projects/123456/users');
      expect(request.request.body).toEqual({email:"test@com", role: "ADMIN"});
  });
});

  describe('editProject', () => {
    it('should return the edited project', () => {
      const editedProject = <any>{
        name: "edited project",
        id: "123456"
      };

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.editProject({name: "edited project", id: "123456"}).subscribe(result => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects/123456');
      request.flush(editedProject);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(editedProject);

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.url).toEqual('http://projects.service/projects/123456');
      expect(request.request.body).toEqual({name: "edited project", id: "123456"});
    });
  });

  describe('deleteProject', () => {
    it('should delete the project', () => {
      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.deleteProject("123456").subscribe(result => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/projects/123456');
      request.flush("");

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual("");

      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual('http://projects.service/projects/123456');
    });
  });

  describe('getUsersConnectLicenses', () => {
    it('should return the licenses associated with the currrent user', () => {
      const licenses = [
        {id: "564798", accounts: [{accountId: "ACC_248"}]},
        {id: "123456", accounts: [{accountId: "ACC_WRONG" }]},
        {id: "65121",accounts: [{accountId: "ACC_789"}]}
      ];

      const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
      config.connectURI = 'http://projects.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectsService = TestBed.inject(ProjectsService);

      const results = [];
      subject.getUsersConnectLicenses().subscribe(result => results.push(result));

      const request = httpTestingController.expectOne('http://projects.service/users/licenses');
      request.flush(licenses);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(licenses);

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual('http://projects.service/users/licenses');
    });
  });
});
