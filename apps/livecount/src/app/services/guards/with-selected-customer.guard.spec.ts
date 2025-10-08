import { TestBed } from '@angular/core/testing';
import { GuardResult, Router, UrlTree } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithSelectedCustomer } from './with-selected-customer.guard';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';

describe('canActivateWithSelectedCustomer', () => {
  let customerFacade: CustomerFacade;
  let router: Router;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade, {
      customer$: EMPTY,
      customerSelected$: of(true),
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
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  it(`should navigate to "${ROUTE_PATHS.CUSTOMERS}" route path when customer is not selected`, async () => {
    customerFacade.customerSelected$ = of(false);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedCustomer(undefined, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual(ROUTE_PATHS.CUSTOMERS);
  });

  it(`should not navigate to "${ROUTE_PATHS.CUSTOMERS}" route path when customer is selected`, async () => {
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithSelectedCustomer(undefined, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });
});
