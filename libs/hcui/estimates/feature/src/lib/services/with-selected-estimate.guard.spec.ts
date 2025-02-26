import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithSelectedEstimate } from './with-selected-estimate.guard';

describe('canActivateWithSelectedEstimate', () => {
  let estimatesFacade: HcuiEstimatesFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = <any>{};

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade) },
        { provide: Router, useFactory: () => router },
      ],
    });
  });

  describe('selectedProjectId is undefined', () => {
    beforeEach(() => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(undefined);
    });
    it('should activate, when estimate is loaded', async () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          redirectTo: 'estimates-fake',
        },
      };

      estimatesFacade.selectedEstimate$ = of(<HcuiEstimate>{});

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedEstimate(next, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });

    it('should not activate, when no estimate loaded', async () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimatesGuard: { redirectTo: 'estimates-fake' },
        },
      };

      estimatesFacade.selectedEstimate$ = of(undefined);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedEstimate(next, undefined) as Observable<GuardResult>)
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
    ].forEach((testCase) => {
      it('should not activate, when next data is undefined', async () => {
        const next: ActivatedRouteSnapshot = { data: testCase.data } as ActivatedRouteSnapshot;

        estimatesFacade.selectedEstimate$ = of(undefined);

        const result = await TestBed.runInInjectionContext(() =>
          firstValueFrom(canActivateWithSelectedEstimate(next, undefined) as Observable<GuardResult>)
        );

        expect(result).not.toBe(true);
      });
    });
  });

  describe('selectedProjectId is set', () => {
    beforeEach(() => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('test-project-id');
    });

    it('should activate, when estimate is loaded', async () => {
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          redirectTo: 'estimates-fake',
        },
      };

      estimatesFacade.selectedEstimate$ = of(<HcuiEstimate>{});

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedEstimate(next, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });

    it('should not activate, when no estimate loaded', async () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimatesGuard: { redirectTo: 'estimates-fake' },
        },
      };

      estimatesFacade.selectedEstimate$ = of(undefined);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedEstimate(next, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('estimates-fake/test-project-id');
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
      it('should not activate, when next data is undefined', async () => {
        const next: ActivatedRouteSnapshot = { data: testCase.data } as ActivatedRouteSnapshot;

        estimatesFacade.selectedEstimate$ = of(undefined);

        const result = await TestBed.runInInjectionContext(() =>
          firstValueFrom(canActivateWithSelectedEstimate(next, undefined) as Observable<GuardResult>)
        );

        expect(result).not.toBe(true);
      });
    });
  });
});
