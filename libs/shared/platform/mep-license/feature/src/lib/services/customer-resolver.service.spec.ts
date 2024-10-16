import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { CustomerResolverService } from './customer-resolver.service';

describe('CustomerResolverService', () => {
  let customerFacade: CustomerFacade;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade);
    customerFacade.showCustomerSelection$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [CustomerResolverService, { provide: CustomerFacade, useFactory: () => customerFacade }],
    });
  });

  it('should call loadCustomerList on resolve', () => {
    const spyOnLoadCustomerList = jest.spyOn(customerFacade, 'loadCustomersToSelect');

    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    service.resolve();

    expect(spyOnLoadCustomerList).toHaveBeenCalledTimes(1);
  });

  it('should emit true when the customer list is loaded and has more than one customer', () => {
    customerFacade.showCustomerSelection$ = of(true);

    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    const emits = [];
    (service.resolve() as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
});
