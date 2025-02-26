import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithSelectedProject } from './with-selected-project.guard';

describe('canActivateWithSelectedProject', () => {
  beforeEach(() => {
    const routerStub = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    const projectsApi = <any>{
      get isProjectsLoaded$() {
        return of(true);
      },
      get allProjects$() {
        return of(undefined);
      },
      selectedProject$: of(undefined),
      loadCustomerProjects() {},
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: ProjectsApi, useFactory: () => projectsApi },
      ],
    });
  });

  it('should activate, when route params is null but projectId in selectedProject$ matches a loaded project', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        {
          id: 'test1',
          name: 'Test 1',
        },
        {
          id: 'test2',
          name: 'Test 2',
        },
      ])
    );
    projectsApi.selectedProject$ = of({ id: 'test1' } as ProjectResponse);
    const next: ActivatedRouteSnapshot = <any>{};

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should activate, when projectId in parameter matches a loaded project', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        {
          id: 'test1',
          name: 'Test 1',
        },
        {
          id: 'test2',
          name: 'Test 2',
        },
      ])
    );

    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {
        projectId: 'test1',
      },
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should activate, when projectId in parameter is noproject', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(true));
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        {
          id: 'test1',
          name: 'Test 1',
        },
        {
          id: 'test2',
          name: 'Test 2',
        },
      ])
    );
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {
        projectId: 'noproject',
      },
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should not activate and redirect to AllEstimates, if no projectId in path or selectedProject$', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        {
          id: 'test1',
          name: 'Test 1',
        },
        {
          id: 'test2',
          name: 'Test 2',
        },
      ])
    );
    projectsApi.selectedProject$ = of({ id: undefined } as ProjectResponse);
    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('');
  });

  it('should not activate and redirect to AllEstimates, if path params and selectedProject$ do not exist', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        {
          id: 'test1',
          name: 'Test 1',
        },
        {
          id: 'test2',
          name: 'Test 2',
        },
      ])
    );
    projectsApi.selectedProject$ = of({ id: undefined } as ProjectResponse);
    const next: ActivatedRouteSnapshot = <any>{};

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('');
  });

  it('should not activate and redirect to AllEstimates when projectId isnt found in loaded projects and selectedProject$ isnt a project without access', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        { id: 'test1', name: 'Test 1' },
        { id: 'test2', name: 'Test 2' },
      ])
    );
    projectsApi.selectedProject$ = of({ id: 'id1', access: 'FULL_ACCESS' } as ProjectResponse);

    const next: ActivatedRouteSnapshot = { params: {} } as ActivatedRouteSnapshot;

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('');
  });

  it('should activate when projectId isnt found in loaded projects and selectedProject$ is a project without access', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        { id: 'test1', name: 'Test 1' },
        { id: 'test2', name: 'Test 2' },
      ])
    );
    projectsApi.selectedProject$ = of({ id: 'id1', access: 'NO_ACCESS' } as ProjectResponse);

    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it("should activate when projectId matches with selectedProject$'s id and found in loaded projects", async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(
      of(<any>[
        { id: 'test1', name: 'Test 1' },
        { id: 'test2', name: 'Test 2' },
      ])
    );
    projectsApi.selectedProject$ = of({ id: 'test2', access: 'FULL_ACCESS' } as ProjectResponse);

    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedProject(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should load the customers projects if projects not already loaded', async () => {
    const projectsApi = TestBed.inject(ProjectsApi);
    projectsApi.selectedProject$ = of(<any>{ id: 'ACC_123456' });
    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(false));
    const loadCustomerSpy = jest.spyOn(projectsApi, 'loadCustomerProjects');

    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    TestBed.runInInjectionContext(() => canActivateWithSelectedProject(next, undefined));

    expect(loadCustomerSpy).toHaveBeenCalled();
  });
});
