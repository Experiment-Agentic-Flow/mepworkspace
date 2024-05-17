import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { EstimateWbsGuard } from './estimate-wbs.guard';

describe('Estimates Guard', () => {
  let subject: EstimateWbsGuard;

  beforeEach(() => {
    const estimatesFacadeStub = <any>{};
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        EstimateWbsGuard,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade) },
        { provide: Router, useFactory: () => routerStub },
      ],
    });

    subject = TestBed.inject(EstimateWbsGuard);
  });

  it('should inject the guard', inject([EstimateWbsGuard], (guard: EstimateWbsGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await subject.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  describe('selectedProjectId is undefined', () => {
    beforeEach(() => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(undefined);
    });
    it('should activate, when estimate is loaded', async () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          redirectTo: 'estimates',
        },
      };

      estimatesFacade.selectedEstimate$ = of(<HcuiEstimate>{});
      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits).toEqual([true]);
    });

    it('should not activate, when no estimate loaded', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

      const emits = [];
      const expected$ = hot('d|', { d: 'test' });
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateWbsGuard: { redirectTo: 'estimates' },
        },
      };

      estimatesFacade.selectedEstimate$ = of(undefined);
      subject.canActivate(next).subscribe((result) => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    });

    using
      .cases([
        {
          data: undefined,
        },
        {
          data: {
            estimateWbsGuard: undefined,
          },
        },
        {
          data: {
            estimateWbsGuard: { redirectTo: undefined },
          },
        },
      ])
      .it('should not activate, when next data is undefined', (next: ActivatedRouteSnapshot) => {
        const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const emits = [];
        const expected$ = hot('d|', { d: undefined });

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe((result) => emits.push(result));

        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });
  });

  describe('selectedProjectId is set', () => {
    beforeEach(() => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('test');
    });
    it('should activate, when estimate is loaded', async () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          redirectTo: 'estimates',
        },
      };

      estimatesFacade.selectedEstimate$ = of(<HcuiEstimate>{});
      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits).toEqual([true]);
    });

    it('should not activate, when no estimate loaded', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

      const emits = [];
      const expected$ = hot('d|', { d: 'test/test' });
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateWbsGuard: { redirectTo: 'estimates' },
        },
      };

      estimatesFacade.selectedEstimate$ = of(undefined);
      subject.canActivate(next).subscribe((result) => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    });

    using
      .cases([
        {
          data: undefined,
        },
        {
          data: {
            estimateWbsGuard: undefined,
          },
        },
        {
          data: {
            estimateWbsGuard: { redirectTo: undefined },
          },
        },
      ])
      .it('should not activate, when next data is undefined', (next: ActivatedRouteSnapshot) => {
        const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const emits = [];
        const expected$ = hot('d|', { d: undefined });

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe((result) => emits.push(result));

        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });
  });
});
