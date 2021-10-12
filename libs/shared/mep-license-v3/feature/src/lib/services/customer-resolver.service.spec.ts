import { TestBed } from '@angular/core/testing';

import { CustomerResolverService } from './customer-resolver.service';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { EMPTY, Observable, of } from 'rxjs';

describe('CustomerResolverService', () => {
  beforeEach(() => {
    const customerFacade: CustomerFacade = <any>{
      loadAll() {},
      get showCustomerSelection$() {
        return EMPTY;
      }
    };

    TestBed.configureTestingModule({
      providers: [
        CustomerResolverService,
        { provide: CustomerFacade, useFactory: () => customerFacade }]
    });
  });

  it('should be created', () => {
    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadCustomerList on resolve', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const spyOnLoadCustomerList = spyOn(customerFacade, 'loadAll');

    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    service.resolve();

    expect(spyOnLoadCustomerList).toHaveBeenCalledTimes(1);
  });

  it('should emit true when the customer list is loaded and has more than one customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'showCustomerSelection$').and.returnValue(of(true));

    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    const emits = [];
    (service.resolve() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
});
