import { TestBed, inject } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { JobsGuard } from './jobs.guard';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('Jobs Guard', () => {
  let subject: JobsGuard;

  beforeEach(() => {
    const estimatesFacadeStub = <any>{};
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        JobsGuard,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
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
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        redirectTo: 'jobs',
      },
    };

    estimatesFacade.selectedEstimate$ = of(<Estimate>{});
    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it('should not activate, when no job loaded', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const emits = [];
    const expected$ = hot('d|', { d: 'test' });
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimatesGuard: { redirectTo: 'estimates' },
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
          estimatesGuard: undefined,
        },
      },
      {
        data: {
          estimatesGuard: { redirectTo: undefined },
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
