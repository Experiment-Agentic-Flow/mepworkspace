import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { customerFacadeStub } from './../../../../stubs/servicesStubs';

import { ROUTE_PATHS } from '../../app.constants';
import { CustomerGuard } from './customer.guard';

describe('CUSTOMER GUARD', () => {
  let guard: CustomerGuard;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: CustomerFacade, useFactory: () => customerFacadeStub }],
    });
    guard = TestBed.inject(CustomerGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it(`should navigate to "${ROUTE_PATHS.CUSTOMERS}" route path when customer is not selected`, (done) => {
    customerFacadeStub.customerSelected$ = of(false);

    guard.canActivate().subscribe((result) => {
      let expected = router.parseUrl(ROUTE_PATHS.CUSTOMERS);
      expect(result as UrlTree).toEqual(expected);
      done();
    });
  });

  it(`should not navigate to "${ROUTE_PATHS.CUSTOMERS}" route path when customer is selected`, (done) => {
    customerFacadeStub.customerSelected$ = of(true);

    guard.canActivate().subscribe((result) => {
      expect(result).toBeTruthy();
      done();
    });
  });
});
