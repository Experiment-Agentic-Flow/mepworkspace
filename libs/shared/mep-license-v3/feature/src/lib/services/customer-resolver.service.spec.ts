import { TestBed } from '@angular/core/testing';

import { CustomerResolverService } from './customer-resolver.service';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

describe('CustomerResolverService', () => {
  beforeEach(() => {
    const customerFacade: CustomerFacade = <any>{
      loadAll() {},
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
});
