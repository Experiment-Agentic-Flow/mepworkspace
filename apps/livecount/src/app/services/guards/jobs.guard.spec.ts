import { TestBed, inject } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { JobsGuard } from './jobs.guard';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

describe('Jobs Guard', () => {
  let subject: JobsGuard;
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });

    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        JobsGuard,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: Router, useFactory: () => routerStub },
      ],
    });
    subject = TestBed.inject(JobsGuard);
  });

  it('should inject the guard', inject([JobsGuard], (guard: JobsGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await subject.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should activate, when job is loaded', async () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        redirectTo: 'jobs',
      },
    };

    estimatesFacade.selectedEstimate$ = of({} as Estimate);
    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it('should not activate, when no job loaded', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);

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
  ].forEach((next: ActivatedRouteSnapshot) => {
    it('should not activate, when next data is undefined', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const emits = [];
      const expected$ = hot('d|', { d: undefined });

      estimatesFacade.selectedEstimate$ = of(undefined);
      subject.canActivate(next).subscribe((result) => emits.push(result));

      jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    });
  });
});
