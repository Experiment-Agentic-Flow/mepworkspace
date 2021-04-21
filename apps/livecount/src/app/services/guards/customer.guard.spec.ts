import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { CustomerFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { customerFacadeStub } from './../../../../stubs/servicesStubs';

import { CUSTOMERS_PATH } from '../../app-routing.module';

import { CustomerGuard } from './customer.guard';


describe('CUSTOMER GUARD', () => {
  let guard: CustomerGuard;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ]
    });
    guard = TestBed.inject(CustomerGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it(`should navigate to "${CUSTOMERS_PATH}" route path when customer is not selected`, (done) => {
    customerFacadeStub.customerSelected$ = of(false);

    guard.canActivate().subscribe(result => {
      let expected = router.parseUrl(CUSTOMERS_PATH);
      expect(result as UrlTree).toEqual(expected);
      done();
    });
  });

  it(`should not navigate to "${CUSTOMERS_PATH}" route path when customer is selected`, (done) => {
    customerFacadeStub.customerSelected$ = of(true);

    guard.canActivate().subscribe(result => {
      expect(result).toBeTruthy();
      done();
    });
  });
});
