import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { QuotationReportsGuard } from '@hcworkspace/hcui/closeout/feature';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { cold } from 'jest-marbles';
import { provideMockStore } from '@ngrx/store/testing';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { signal } from '@angular/core';

describe('QuotationReportsGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => QuotationReportsGuard(...guardParameters));

  let closeoutFacade: CloseoutFacade;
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
    closeoutFacade = MockService(CloseoutFacade, {
      quotationReportFinalPricingTotal: signal(null),
    });
    router = MockService(Router);
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of(null),
    });

    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: Router, useValue: router },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should activate when quotationReportFinalPricingTotal signal has a value', () => {
    closeoutFacade.quotationReportFinalPricingTotal = signal(4500);

    const expected$ = cold('(a|)', { a: true });

    expect(executeGuard(mockRoute, {} as RouterStateSnapshot)).toBeObservable(expected$);
  });

  it('should redirect to redirectTo path when signal is null and selectedEstimate exists', () => {
    closeoutFacade.quotationReportFinalPricingTotal = signal(null);
    estimatesApi.selectedEstimate$ = of({ id: 'id1' } as Estimate);

    const routerSpy = jest.spyOn(router, 'parseUrl');

    executeGuard(mockRoute, {} as RouterStateSnapshot);

    expect(routerSpy).toHaveBeenCalledWith('final-pricing');
  });

  it('should redirect to root when signal is null and no selectedEstimate', () => {
    closeoutFacade.quotationReportFinalPricingTotal = signal(null);
    estimatesApi.selectedEstimate$ = of(null);

    const routerSpy = jest.spyOn(router, 'parseUrl');

    executeGuard(mockRoute, {} as RouterStateSnapshot);

    expect(routerSpy).toHaveBeenCalledWith('');
  });
});
