import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';
import { CustomerEffects } from './customer.effects';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerSelected,
  NoCustomerAvailable,
  CustomerLoadError,
  AutoSelectCustomer,
  ShowCustomerSelection
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { CustomerClaimAdded } from './license.actions';

describe('CustomerEffects', () => {
  let actions$: Observable<any>;
  let customerEffects: CustomerEffects;

  beforeEach(() => {
    const restLicenseService: RestLicenseService = <any>{
      addUser(): any { },
      saveCustomer(): any { },
      getCustomers(): any {
        return of();
      },
      addCustomerClaim(): any {
        return of(<any>{ data: 'data' });
      }
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: RestLicenseService, useFactory: () => restLicenseService },
        provideMockActions(() => actions$)
      ]
    });

    customerEffects = TestBed.inject(CustomerEffects);
  });

  it('should return CustomerLoaded with a customer list on LoadCustomer when the service returns values', () => {
    const customer: Customer = <any>{
      accountId: '123',
      accountName: 'foo',
      sku: 'sku',
      uuid: 'uuid'
    };
    const restLicenseServiceStub = TestBed.inject(RestLicenseService);
    spyOn(restLicenseServiceStub, 'getCustomers').and.returnValue(of([customer]));

    actions$ = hot('a', { a: new LoadCustomer() });

    expect(customerEffects.loadCustomer$).toBeObservable(hot('a', { a: new CustomerLoaded([customer]) }));
  });

  it('should return CustomerLoadError when an error occurs', () => {
    const restLicenseServiceStub = TestBed.inject(RestLicenseService);
    const error = 'error!';
    spyOn(restLicenseServiceStub, 'getCustomers').and.returnValue(cold('#', {}, error));

    actions$ = hot('a', { a: new LoadCustomer() });

    expect(customerEffects.loadCustomer$).toBeObservable(hot('a', { a: new CustomerLoadError(error) }));
  });

  it('should return CustomerClaimAdded on CustomerSelected', () => {
    const customer: Customer = <any>{
      accountId: '123',
      accountName: 'foo',
      sku: 'sku',
      uuid: 'uuid'
    };

    actions$ = hot('a', { a: new CustomerSelected(customer) });

    expect(customerEffects.customerSelected$).toBeObservable(hot('a', { a: new CustomerClaimAdded(customer.sku) }));
  });

  it('should return CustomerLoadError on CustomerSelected when service throws an error', () => {
    const restLicenseServiceStub = TestBed.inject(RestLicenseService);
    const error = 'error!';
    spyOn(restLicenseServiceStub, 'addCustomerClaim').and.returnValue(cold('#', {}, error));

    actions$ = hot('a', { a: new CustomerSelected(<any>{ accountId: '123', sku: 'sku' }) });

    expect(customerEffects.customerSelected$).toBeObservable(hot('a', { a: new CustomerLoadError(error) }));
  });

  it('should return NoCustomerAvailable on CustomerLoaded when the payload is null', () => {
    actions$ = hot('a', { a: new CustomerLoaded(null) });

    expect(customerEffects.selectCustomer$).toBeObservable(hot('a', { a: new NoCustomerAvailable() }));
  });

  it('should return NoCustomerAvailable on CustomerLoaded when the payload is an empty list', () => {
    actions$ = hot('a', { a: new CustomerLoaded([]) });

    expect(customerEffects.selectCustomer$).toBeObservable(hot('a', { a: new NoCustomerAvailable() }));
  });

  it('should return AutoSelectCustomer on CustomerLoaded when the payload is a list with one customer', () => {
    const customer: Customer = <any>{
      accountId: '123',
      accountName: 'foo',
      sku: 'sku',
      uuid: 'uuid'
    };
    actions$ = hot('a', { a: new CustomerLoaded([customer]) });

    expect(customerEffects.selectCustomer$).toBeObservable(hot('a', { a: new AutoSelectCustomer(customer) }));
  });

  it('should return ShowCustomerSelection on CustomerLoaded when the payload is a list with multiple customers', () => {
    actions$ = hot('a', { a: new CustomerLoaded([<any>{ accountId: '123' }, <any>{ accountId: '321' }]) });

    expect(customerEffects.selectCustomer$).toBeObservable(hot('a', { a: new ShowCustomerSelection() }));
  });

  it('should return CustomerSelected on AutoSelectCustomer', () => {
    const customer: Customer = <any>{
      accountId: '123',
      accountName: 'foo',
      sku: 'sku',
      uuid: 'uuid'
    };
    actions$ = hot('a', { a: new AutoSelectCustomer(customer) });

    expect(customerEffects.autoSelectCustomer$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
  });
});
