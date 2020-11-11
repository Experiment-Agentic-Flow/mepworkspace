import { TestBed } from '@angular/core/testing';

import { CustomerResolverService } from './customer-resolver.service';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { EMPTY, of, Observable } from 'rxjs';

describe('CustomerResolverService', () => {
  beforeEach(() => {
    const mepLicenseApiStub: MepLicenseApi = <any>{
      loadCustomerList() {},
      get showCustomerSelection$() {
        return EMPTY;
      }
    };

    TestBed.configureTestingModule({
      providers: [CustomerResolverService, { provide: MepLicenseApi, useFactory: () => mepLicenseApiStub }]
    });
  });

  it('should be created', () => {
    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadCustomerList on resolve', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    const spyOnLoadCustomerList = spyOn(mepLicenseApi, 'loadCustomerList');

    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    service.resolve();

    expect(spyOnLoadCustomerList).toHaveBeenCalledTimes(1);
  });

  it('should emit true when the customer list is loaded and has more than one customer', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'showCustomerSelection$').and.returnValue(of(true));

    const service: CustomerResolverService = TestBed.inject(CustomerResolverService);
    const emits = [];
    (service.resolve() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
});
