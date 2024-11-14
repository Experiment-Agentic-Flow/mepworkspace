import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';

import { ReportsGuard } from './reports.guard';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { cold } from 'jest-marbles';
import { provideMockStore } from '@ngrx/store/testing';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('ReportsGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => ReportsGuard(...guardParameters));

  let reportsFacade: ReportsFacade;
  let router: Router;
  let estimatesApi: EstimatesApi;

  const mockRoute = {
    data: {
      reportsGuard: {
        redirectTo: 'final-pricing',
      },
    },
  } as unknown as ActivatedRouteSnapshot;

  beforeEach(() => {
    reportsFacade = MockService(ReportsFacade, {
      closeoutFinalPrice$: EMPTY,
    });
    router = MockService(Router);
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: Router, useValue: router },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should activate when closeoutFinalPrice$ emits a value', () => {
    reportsFacade.closeoutFinalPrice$ = of(10);

    const expected$ = cold('(a|)', { a: true });

    expect(executeGuard(mockRoute, {} as RouterStateSnapshot)).toBeObservable(expected$);
  });

  it('should not activate when closeoutFinalPrice$ does not emit a value and route home', () => {
    estimatesApi.selectedEstimate$ = of({ id: 'id1' } as Estimate);
    reportsFacade.closeoutFinalPrice$ = of(null);

    const routerSpy = jest.spyOn(router, 'parseUrl');

    executeGuard(mockRoute, {} as RouterStateSnapshot);

    expect(routerSpy).toHaveBeenCalledWith('final-pricing');
  });

  it('should not activate when closeoutFinalPrice$ does not emit a value and route to final-pricing', () => {
    estimatesApi.selectedEstimate$ = of(null);
    reportsFacade.closeoutFinalPrice$ = of(null);

    const routerSpy = jest.spyOn(router, 'parseUrl');

    executeGuard(mockRoute, {} as RouterStateSnapshot);

    expect(routerSpy).toHaveBeenCalledWith('');
  });
});
