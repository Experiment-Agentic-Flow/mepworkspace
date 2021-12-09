import { TestBed, inject } from '@angular/core/testing';
import { EstimatesProjectGuard } from './estimates-project.guard';
import { of } from 'rxjs';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { readFirst } from '@nrwl/angular/testing/src/testing-utils';
import { StateService } from '../..';

describe('Estimates Project Guard', () => {
    let subject: EstimatesProjectGuard;

    beforeEach(() => {

        const routerStub: Router = <any>{
          parseUrl() {
            return of();
          }
        };
        const stateServiceStub = <any>{
            allUserProjects$: of(undefined),
            selectedProjectId$: of(undefined)
        };

        TestBed.configureTestingModule({

            providers: [
                EstimatesProjectGuard,
                { provide: Router, useFactory: () => routerStub },
                { provide: StateService, useFactory: () => stateServiceStub }
            ]
        });

        subject = TestBed.inject(EstimatesProjectGuard);
    });

    it('should inject the guard', inject([EstimatesProjectGuard], (guard: EstimatesProjectGuard) => {
      expect(guard).toBeTruthy();
    }));

    it('should build a tree', async () => {
      const tree = await readFirst(subject.buildTree('url'));
      expect(tree).toBeTruthy();
    });

    it('should activate, when route params is null but projectId in selectedProjectId$ matches a loaded project', async () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of([
        {
          id: 'test1',
          name: 'Test 1'
        },
        {
          id: 'test2',
          name: 'Test 2'
        }
      ]);
      const emits = [];
      stateService.selectedProjectId$ = of('test1');
      const next: ActivatedRouteSnapshot = <any>{
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      expect(emits).toEqual([true]);
    });

    it('should activate, when projectId in parameter matches a loaded project', async () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of([
        {
          id: 'test1',
          name: 'Test 1'
        },
        {
          id: 'test2',
          name: 'Test 2'
        }
      ]);
      const emits = [];
      const next: ActivatedRouteSnapshot = <any>{
        params: {
          projectId: 'test1'
        }
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      expect(emits).toEqual([true]);
    });

    it('should activate, when projectId in parameter is noproject', async () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of([
        {
          id: 'test1',
          name: 'Test 1'
        },
        {
          id: 'test2',
          name: 'Test 2'
        }
      ]);
      const emits = [];
      const next: ActivatedRouteSnapshot = <any>{
        params: {
          projectId: 'noproject'
        }
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      expect(emits).toEqual([true]);
    });

    it('should not activate and redirect to projects, when allUserProjects$ is falsy', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of(undefined);
      const emits = [];
      const expected$ = hot('d|', { d: 'projects' });
      const next: ActivatedRouteSnapshot = <any>{
        params: {
          projectId: 'test1'
        }
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
      expect(subject.buildTree).toHaveBeenCalledWith('projects');
    });

    it('should not activate and redirect to projects, when allUserProjects$ does not have a project with id === projectId', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of([
        {
          id: 'test1',
          name: 'Test 1'
        },
        {
          id: 'test2',
          name: 'Test 2'
        }
      ]);
      const emits = [];
      const expected$ = hot('d|', { d: 'projects' });
      const next: ActivatedRouteSnapshot = <any>{
        params: {
          projectId: 'test3'
        }
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
      expect(subject.buildTree).toHaveBeenCalledWith('projects');
    });

    it('should not activate and redirect to projects, if no projectId in path or selectedProjectId$', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of([
        {
          id: 'test1',
          name: 'Test 1'
        },
        {
          id: 'test2',
          name: 'Test 2'
        }
      ]);
      stateService.selectedProjectId$ = of('');
      const emits = [];
      const expected$ = hot('d|', { d: 'projects' });
      const next: ActivatedRouteSnapshot = <any>{
        params: {
        }
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
      expect(subject.buildTree).toHaveBeenCalledWith('projects');
    });

    it('should not activate and redirect to projects, if path params and selectedProjectId$ do not exist', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allUserProjects$ = of([
        {
          id: 'test1',
          name: 'Test 1'
        },
        {
          id: 'test2',
          name: 'Test 2'
        }
      ]);
      stateService.selectedProjectId$ = of(null);
      const emits = [];
      const expected$ = hot('d|', { d: 'projects' });
      const next: ActivatedRouteSnapshot = <any>{
      };

      subject.canActivate(next).subscribe(result => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
      expect(subject.buildTree).toHaveBeenCalledWith('projects');
    });

});
