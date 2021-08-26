import { using } from 'jasmine-test-cases';
import { EMPTY, of } from 'rxjs';
import { ProjectsConfig } from '../config/projectsConfig';
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ConnectProjectsClient } from './connect-projects.client';
import { ProjectsStateService } from '../application-services/projects-state.service';
import { Project, ServiceResponse } from 'trimble-connect-sdk';
import { hot } from 'jasmine-marbles';

describe('ConnectProjectsClient', () => {
  const projectsConfig: ProjectsConfig = <any>{
    connectURI: 'https://org-test.uri.com'
  };
  const projectsStateService: ProjectsStateService = <any>{
    accessToken$: EMPTY
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ConnectProjectsClient,
        { provide: ProjectsConfig, useFactory: () => projectsConfig },
        { provide: ProjectsStateService, useFactory: () => projectsStateService }
      ]
    })
  );

  it('should be created', () => {
    const projectsClient: ConnectProjectsClient = TestBed.inject(ConnectProjectsClient);
    expect(projectsClient).toBeTruthy();
  });

  it('should populate config when token is defined', () => {
    const projectsStateService: ProjectsStateService = TestBed.inject(ProjectsStateService);
    const TOKEN: string = '1234567890';
    projectsStateService.accessToken$ = of(TOKEN);

    const projectsClient: ConnectProjectsClient = TestBed.inject(ConnectProjectsClient);

    expect(projectsClient).toBeTruthy();
    expect(projectsClient.config).toBeTruthy();

    expect(projectsClient.config.serviceUri).toEqual(projectsConfig.connectURI);

    expect(projectsClient.config.credentials).toBeTruthy();
    expect(projectsClient.config.credentials.token).toEqual(TOKEN);
  });

  using.cases([null], [undefined]).it('should NOT populate config when token is undefined', (token: string) => {
    const projectsStateService: ProjectsStateService = TestBed.inject(ProjectsStateService);
    projectsStateService.accessToken$ = of(token);

    const projectsClient: ConnectProjectsClient = new ConnectProjectsClient(projectsConfig, projectsStateService);

    expect(projectsClient).toBeTruthy();
    expect(projectsClient.config).toBeTruthy();

    expect(projectsClient.config.credentials).toBeUndefined();
    expect(projectsClient.config.serviceUri).toBeDefined(); //serviceUri is always set with default value
  });

  it('listAllProjects should call listProjects converted to an observable', fakeAsync(() => {
    const projectsClient: ConnectProjectsClient = TestBed.inject(ConnectProjectsClient);

    const projectsData = [
      {
        name: "Project 1"
      }
    ];
    const serviceResponse: ServiceResponse<Project[]> = <any>{
      data: projectsData,
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    spyOn(projectsClient, 'listProjects').and.returnValue(Promise.resolve(serviceResponse));

    const results = [];

    projectsClient.listAllProjects().subscribe(x => {
      if(x) {
        results.push(x)
      }
    });

    tick();

    expect(results[0]).toEqual(serviceResponse);
  }));

  it('should set isAlive on false when ngOnDestroy is called', () => {
    const projectsClient: ConnectProjectsClient = TestBed.inject(ConnectProjectsClient);

    projectsClient.ngOnDestroy();

    expect(projectsClient.isAlive).toEqual(false);
  });
});
