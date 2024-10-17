import { TestBed, inject } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { hot } from 'jest-marbles';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../..';
import { EstimatesProjectGuard } from './estimates-project.guard';

describe('Estimates Project Guard', () => {
  let subject: EstimatesProjectGuard;

  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    const stateServiceStub = <any>{
      allUserProjects$: of(undefined),
      selectedProject$: of(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        EstimatesProjectGuard,
        { provide: Router, useFactory: () => routerStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });

    subject = TestBed.inject(EstimatesProjectGuard);
  });

  it('should inject the guard', inject([EstimatesProjectGuard], (guard: EstimatesProjectGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await subject.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should activate, when route params is null but projectId in selectedProject$ matches a loaded project', async () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ]);
    const emits = [];
    stateService.selectedProject$ = of({ id: 'test1' } as ProjectResponse);
    const next: ActivatedRouteSnapshot = <any>{};

    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it('should activate, when projectId in parameter matches a loaded project', async () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ]);
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {
        projectId: 'test1',
      },
    };

    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it('should activate, when projectId in parameter is noproject', async () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ]);
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {
        projectId: 'noproject',
      },
    };

    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it('should not activate and redirect to AllEstimates, if no projectId in path or selectedProject$', () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ]);
    stateService.selectedProject$ = of({ id: undefined } as ProjectResponse);
    const emits = [];
    const expected$ = hot('d|', { d: '' });
    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    subject.canActivate(next).subscribe((result) => emits.push(result));

    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

    expect(subject.canActivate(next)).toBeObservable(expected$);
  });

  it('should not activate and redirect to AllEstimates, if path params and selectedProject$ do not exist', () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ]);
    stateService.selectedProject$ = of({ id: undefined } as ProjectResponse);
    const emits = [];
    const expected$ = hot('d|', { d: '' });
    const next: ActivatedRouteSnapshot = <any>{};

    subject.canActivate(next).subscribe((result) => emits.push(result));

    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

    expect(subject.canActivate(next)).toBeObservable(expected$);
  });

  it('should not activate and redirect to AllEstimates when projectId isnt found in loaded projects and selectedProject$ isnt a project without access', () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      { id: 'test1', name: 'Test 1' },
      { id: 'test2', name: 'Test 2' },
    ]);
    stateService.selectedProject$ = of({ id: 'id1', access: 'FULL_ACCESS' } as ProjectResponse);

    const emits = [];
    const expected$ = hot('d|', { d: '' });
    const next: ActivatedRouteSnapshot = { params: {} } as ActivatedRouteSnapshot;

    subject.canActivate(next).subscribe((result) => emits.push(result));

    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

    expect(subject.canActivate(next)).toBeObservable(expected$);
  });

  it('should activate when projectId isnt found in loaded projects and selectedProject$ is a project without access', () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      { id: 'test1', name: 'Test 1' },
      { id: 'test2', name: 'Test 2' },
    ]);
    stateService.selectedProject$ = of({ id: 'id1', access: 'NO_ACCESS' } as ProjectResponse);

    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it("should activate when projectId matches with selectedProject$'s id and found in loaded projects", () => {
    const stateService = TestBed.inject(StateService);
    stateService.allUserProjects$ = of([
      { id: 'test1', name: 'Test 1' },
      { id: 'test2', name: 'Test 2' },
    ]);
    stateService.selectedProject$ = of({ id: 'test2', access: 'FULL_ACCESS' } as ProjectResponse);

    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      params: {},
    };

    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });
});
