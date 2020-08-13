import { TestBed } from '@angular/core/testing';

import { CustomerResolverService } from './customer-resolver.service';
import { MepLicenseApi } from '../publicapi/MepLicenseApi';

describe('CustomerResolverService', () => {
  beforeEach(() => {
    const mepLicenseApiStub: MepLicenseApi = <any>{
      loadCustomerList() {},
      selectCustomer() {},
      get loaded$() {
        return;
      },
      get customerCount$() {
        return;
      },
      get allCustomer$() {
        return;
      }
    };

    TestBed.configureTestingModule({
      providers: [
        CustomerResolverService,
        { provide: MepLicenseApi, useFactory: () => mepLicenseApiStub }
      ]
    });
  });

  it('should be created', () => {
    const service: CustomerResolverService = TestBed.get(CustomerResolverService);
    expect(service).toBeTruthy();
  });
});
