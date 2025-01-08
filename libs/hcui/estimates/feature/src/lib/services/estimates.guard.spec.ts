import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { EstimatesGuard } from './estimates.guard';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

describe('Estimates Guard', () => {
  let subject: EstimatesGuard;

  beforeEach(() => {
    const estimatesFacadeStub = <any>{};
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        EstimatesGuard,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade) },
        { provide: Router, useFactory: () => routerStub },
      ],
    });

    subject = TestBed.inject(EstimatesGuard);
  });

  it('should inject the guard', inject([EstimatesGuard], (guard: EstimatesGuard) => {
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
          redirectTo: ROUTE_PATHS.HOME_PAGE,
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
          estimatesGuard: { redirectTo: ROUTE_PATHS.HOME_PAGE },
        },
      };

      estimatesFacade.selectedEstimate$ = of(undefined);
      subject.canActivate(next).subscribe((result) => emits.push(result));

      jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    });

    [
      {
        data: undefined,
      } as ActivatedRouteSnapshot,
      {
        data: {
          estimatesGuard: undefined,
        },
      },
      {
        data: {
          estimatesGuard: { redirectTo: undefined },
        },
      },
    ].forEach((testCase) => {
      it('should not activate, when next data is undefined', () => {
        const next: ActivatedRouteSnapshot = { data: testCase.data } as ActivatedRouteSnapshot;
        const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const emits = [];
        const expected$ = hot('d|', { d: undefined });

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe((result) => emits.push(result));

        jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });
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
          redirectTo: ROUTE_PATHS.HOME_PAGE,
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
          estimatesGuard: { redirectTo: ROUTE_PATHS.HOME_PAGE },
        },
      };

      estimatesFacade.selectedEstimate$ = of(undefined);
      subject.canActivate(next).subscribe((result) => emits.push(result));

      jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    });

    [
      {
        data: undefined,
      } as ActivatedRouteSnapshot,
      {
        data: {
          estimatesGuard: undefined,
        },
      },
      {
        data: {
          estimatesGuard: { redirectTo: undefined },
        },
      },
    ].forEach((testCase) => {
      it('should not activate, when next data is undefined', () => {
        const next: ActivatedRouteSnapshot = { data: testCase.data } as ActivatedRouteSnapshot;
        const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const emits = [];
        const expected$ = hot('d|', { d: undefined });

        estimatesFacade.selectedEstimate$ = of(undefined);
        subject.canActivate(next).subscribe((result) => emits.push(result));

        jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

        expect(subject.canActivate(next)).toBeObservable(expected$);
      });
    });
  });
});
