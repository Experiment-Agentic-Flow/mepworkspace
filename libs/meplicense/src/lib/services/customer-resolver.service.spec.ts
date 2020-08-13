import { TestBed } from '@angular/core/testing';

import { CustomerResolverService } from './customer-resolver.service';
import { MepLicenseApi } from '../publicapi/MepLicenseApi';
import { EMPTY, of, Observable } from 'rxjs';

describe('CustomerResolverService', () => {
  beforeEach(() => {
    const mepLicenseApiStub: MepLicenseApi = <any>{
      loadCustomerList() {},
      selectCustomer() {},
      get loaded$() {
        return EMPTY;
      },
      get customerCount$() {
        return EMPTY;
      },
      get allCustomer$() {
        return EMPTY;
      }
    };

    TestBed.configureTestingModule({
      providers: [CustomerResolverService, { provide: MepLicenseApi, useFactory: () => mepLicenseApiStub }]
    });
  });

  it('should be created', () => {
    const service: CustomerResolverService = TestBed.get(CustomerResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadCustomerList on resolve', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    const spyOnLoadCustomerList = spyOn(mepLicenseApi, 'loadCustomerList');

    const service: CustomerResolverService = TestBed.get(CustomerResolverService);
    service.resolve();

    expect(spyOnLoadCustomerList).toHaveBeenCalledTimes(1);
  });

  it('should call selectCustomer and emit true when there is only one customer in the customer list', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'loaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'customerCount$').and.returnValue(of(1));
    const customer = <any>{
      accountId: '1234'
    };
    spyOnProperty(mepLicenseApi, 'allCustomer$').and.returnValue(of([customer]));
    const spyOnSelectCustomer = spyOn(mepLicenseApi, 'selectCustomer');

    const service: CustomerResolverService = TestBed.get(CustomerResolverService);
    const emits = [];
    (service.resolve() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(spyOnSelectCustomer).toHaveBeenCalledWith(customer);
    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should emit true and not call selectCustomer when the customer list is loaded and has more than one customer', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'loaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'customerCount$').and.returnValue(of(2));
    spyOnProperty(mepLicenseApi, 'allCustomer$').and.returnValue(
      of([
        <any>{
          accountId: '1234'
        },
        <any>{
          accountId: '4321'
        }
      ])
    );
    const spyOnSelectCustomer = spyOn(mepLicenseApi, 'selectCustomer');

    const service: CustomerResolverService = TestBed.get(CustomerResolverService);
    const emits = [];
    (service.resolve() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(spyOnSelectCustomer).not.toHaveBeenCalled();
    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
});
