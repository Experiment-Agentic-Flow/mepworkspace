import { TestBed, inject } from '@angular/core/testing';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimatesGuard } from './estimates.guard';
import { of } from 'rxjs';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { readFirst, hot } from '@nrwl/angular/testing';
import { using } from 'jasmine-test-cases';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { MockService } from 'ng-mocks';

describe('Estimates Guard', () => {
    let subject: EstimatesGuard;

    beforeEach(() => {

        const estimatesFacadeStub = <any>{
        };
        const routerStub: Router = <any>{
          parseUrl() {
            return of();
          }
        };

        TestBed.configureTestingModule({

            providers: [
                EstimatesGuard,
                { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
                { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade) },
                { provide: Router, useFactory: () => routerStub }
            ]
        });

        subject = TestBed.inject(EstimatesGuard);
    });

    it('should inject the guard', inject([EstimatesGuard], (guard: EstimatesGuard) => {
      expect(guard).toBeTruthy();
    }));

    it('should build a tree', async () => {
      const tree = await readFirst(subject.buildTree('url'));
      expect(tree).toBeTruthy();
    });

    describe(('selectedProject is undefined'), () => {
      beforeEach(() => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProject$ = of(undefined);
      });
      it('should activate, when estimate is loaded', async () => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const emits = [];
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            redirectTo: 'estimates'
          }
        };

        estimatesFacade.selectedEstimate$ = of(<Estimate>{});
        subject.canActivate(next).subscribe(result => emits.push(result));

        expect(emits).toEqual([true]);
      });

      it('should not activate, when no estimate loaded', () => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);

        const emits = [];
        const expected$ = hot('d|', { d: 'test' });
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            estimatesGuard: { redirectTo: 'estimates' }
          }
        };

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe(result => emits.push(result));

        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });

      using
      .cases([
        {
          data: undefined
        },
        {
          data: {
            estimatesGuard: undefined
          }
        },
        {
          data: {
            estimatesGuard: { redirectTo: undefined }
          }
        }
      ])
      .it('should not activate, when next data is undefined', (next: ActivatedRouteSnapshot) => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const emits = [];
        const expected$ = hot('d|', { d: undefined });

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe(result => emits.push(result));

        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });
    });

    describe(('selectedProject is set'), () => {
      beforeEach(() => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProject$ = of({id: 'test'} as any);
      });
      it('should activate, when estimate is loaded', async () => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const emits = [];
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            redirectTo: 'estimates'
          }
        };

        estimatesFacade.selectedEstimate$ = of(<Estimate>{});
        subject.canActivate(next).subscribe(result => emits.push(result));

        expect(emits).toEqual([true]);
      });

      it('should not activate, when no estimate loaded', () => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);

        const emits = [];
        const expected$ = hot('d|', { d: 'test/test' });
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            estimatesGuard: { redirectTo: 'estimates' }
          }
        };

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe(result => emits.push(result));

        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });

      using
      .cases([
        {
          data: undefined
        },
        {
          data: {
            estimatesGuard: undefined
          }
        },
        {
          data: {
            estimatesGuard: { redirectTo: undefined }
          }
        }
      ])
      .it('should not activate, when next data is undefined', (next: ActivatedRouteSnapshot) => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const emits = [];
        const expected$ = hot('d|', { d: undefined });

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe(result => emits.push(result));

        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });
    });

});
