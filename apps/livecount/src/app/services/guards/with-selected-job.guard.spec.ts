import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithSelectedJob } from './with-selected-job.guard';

describe('canActivateWithSelectedJob', () => {
  let estimatesFacade: EstimatesFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should activate, when job is loaded', async () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        redirectTo: 'jobs',
      },
    };

    estimatesFacade.selectedEstimate$ = of({} as Estimate);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedJob(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should not activate, when no job loaded', async () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);

    const next = {
      data: {
        jobsGuard: { redirectTo: 'estimates-fake' },
      } as any,
    } as ActivatedRouteSnapshot;

    estimatesFacade.selectedEstimate$ = of(undefined);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedJob(next, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('estimates-fake');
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
    it('should not activate, when next data is undefined', async () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);

      estimatesFacade.selectedEstimate$ = of(undefined);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedJob(next, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual(undefined);
    });
  });
});
