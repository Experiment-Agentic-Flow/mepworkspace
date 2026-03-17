import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { QuotationReportsGuard } from '@hcworkspace/hcui/closeout/feature';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { cold } from 'jest-marbles';
import { provideMockStore } from '@ngrx/store/testing';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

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
      finalPricing$: EMPTY,
    });
    router = MockService(Router);
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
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

  it('should activate when finalPricing$ emits a value', () => {
    closeoutFacade.finalPricing$ = of({ footerProjectTotal: 10 } as any);

    const expected$ = cold('(a|)', { a: true });

    expect(executeGuard(mockRoute, {} as RouterStateSnapshot)).toBeObservable(expected$);
  });

  it('should not activate when finalPricing$ emits null and selectedEstimate exists', () => {
    estimatesApi.selectedEstimate$ = of({ id: 'id1' } as Estimate);
    closeoutFacade.finalPricing$ = of(null);

    const routerSpy = jest.spyOn(router, 'parseUrl');

    executeGuard(mockRoute, {} as RouterStateSnapshot);

    expect(routerSpy).toHaveBeenCalledWith('final-pricing');
  });

  it('should not activate when finalPricing$ emits null and no selectedEstimate', () => {
    estimatesApi.selectedEstimate$ = of(null);
    closeoutFacade.finalPricing$ = of(null);

    const routerSpy = jest.spyOn(router, 'parseUrl');

    executeGuard(mockRoute, {} as RouterStateSnapshot);

    expect(routerSpy).toHaveBeenCalledWith('');
  });
});
