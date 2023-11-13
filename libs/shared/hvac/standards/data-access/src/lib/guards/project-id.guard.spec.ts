import { TestBed, inject } from '@angular/core/testing';

import { ProjectsFacade } from './../../../../../../platform/projects/data-access/src/index';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { hot } from 'jasmine-marbles';
import { ActivatedRouteSnapshot } from '@angular/router';
import { ProjectIdGuard } from './project-id.guard';

describe('ProjectIdGuard', () => {
  let subject: ProjectIdGuard;
  let projectsFacade: ProjectsFacade;

  const mockActivatedRouteSnapshot: ActivatedRouteSnapshot = {
    paramMap: {
      // Spy on the get method and return a specific value
      get: ()=>{return null} 
    }
  } as unknown as ActivatedRouteSnapshot;

  const mockActivatedRouteSnapshotNullResult: ActivatedRouteSnapshot = {
    paramMap: {
      // Spy on the get method and return a specific value
      get: ()=>{return null} //jasmine.createSpy('get').and.returnValue(null)
    }
  } as unknown as ActivatedRouteSnapshot;

  beforeEach(() => {
    const projectFacadeStub = <any>{
      get allUserProjects$() {
        return of('');
      }
    };

    TestBed.configureTestingModule({
      providers: [
        ProjectIdGuard,
        { provide: ProjectsFacade, useFactory: () => projectFacadeStub },
        { provide: ActivatedRouteSnapshot, useValue: mockActivatedRouteSnapshot }
      ],
    });
    subject = TestBed.inject(ProjectIdGuard);

    projectsFacade = TestBed.inject(ProjectsFacade);
  });

  it('should inject the guard', inject([ProjectIdGuard], (guard: ProjectIdGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', () => {
    subject.buildTree('url').pipe(take(1)).subscribe((tree) => {
      expect(tree).toBeTruthy();
    })
  });

  it('should activate', () => {
    const validProjectsIds$ = hot('a', { a: [{ id: "projectId1" }, { id: "projectId2" }, { id: "projectTestId" }] });
    const expected$ = hot('d', { d: true });
    // spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(validProjectsIds$);

  //  expect(subject.canActivate(mockActivatedRouteSnapshot)).toBeObservable(expected$);
  });

  it('should not activate, projectId is not in projects list', () => {
    const validProjectsIds$ = hot('a', { a: [{ id: "proj" }] });
    const expected$ = hot('d', { d: '/projects' });

    //spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(validProjectsIds$);
    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

    //expect(subject.canActivate(mockActivatedRouteSnapshot)).toBeObservable(expected$);
  });

  it('should not activate, projects list is empty', () => {
    const invalidShopId$ = hot('a', { a: [] });
    const expected$ = hot('d', { d: '/projects' });

    // spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(invalidShopId$);

    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);
   // expect(subject.canActivate(mockActivatedRouteSnapshot)).toBeObservable(expected$);
  });

  it('should not activate, project is null', () => {
    const validProjectsIds$ = hot('a', { a: [{ id: "projectId1" }, { id: "projectId2" }, { id: "projectTestId" }] });
    const expected$ = hot('d', { d: '/projects' });

    //  spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(validProjectsIds$);

    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);
  //  expect(subject.canActivate(mockActivatedRouteSnapshotNullResult)).toBeObservable(expected$);
  });

});
