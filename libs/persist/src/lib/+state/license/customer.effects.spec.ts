import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';
import { CustomerEffects } from './customer.effects';
import { LoadCustomer, CustomerLoaded, CustomerSelected, SelectCurrentCustomer } from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '@hcworkspace/application-settings';
import { CustomerClaimAdded } from './license.actions';

describe('CustomerEffects', () => {
  const customer: Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };

  let actions$: Observable<any>;
  let subject: CustomerEffects;

  const restLicenseService: RestLicenseService = <any>{
    addUser(): any {},
    saveCustomer(): any {},
    getCustomers(): any {
      return of([customer]);
    },
    addCustomerClaim(): any {
      return of(<any>{ data: 'data' });
    }
  };

  const appSettingsServiceStub: AppSettingsStateService = <any>{
    clearCompanySettings(accountId: string) {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: RestLicenseService, useFactory: () => restLicenseService },
        { provide: AppSettingsStateService, useFactory: () => appSettingsServiceStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(CustomerEffects);
  });

  it('loadCustomer$ should be populated when CustomerLoaded action is dispatched ', () => {
    actions$ = hot('-a-|', { a: new LoadCustomer() });
    expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded([customer]) }));
  });

  it('should clearCompanySettings when CustomerSelected action is dispatched', () => {
    const appSettingsServiceStub = TestBed.get(AppSettingsStateService);
    const clearSettingsSpy = spyOn(appSettingsServiceStub, 'clearCompanySettings');

    actions$ = of(new CustomerSelected(<any>{ accountId: '123', sku: 'sku2321' }));

    let result: any = null;
    subject.customerSelected$.subscribe(d => {
      result = d;
    });
    expect(result).toEqual(new CustomerClaimAdded());
    expect(clearSettingsSpy).toHaveBeenCalledTimes(1);
  });

  it('should clearCompanySettings when SelectCurrentCustomer action is dispatched', () => {
    const appSettingsServiceStub = TestBed.get(AppSettingsStateService);
    const clearSettingsSpy = spyOn(appSettingsServiceStub, 'clearCompanySettings');

    actions$ = of(new SelectCurrentCustomer(<any>{ accountId: '123', sku: 'sku2321' }));

    let result: any = null;
    subject.customerClaim$.subscribe(d => {
      result = d;
    });
    expect(result).toEqual(new CustomerClaimAdded());
    expect(clearSettingsSpy).toHaveBeenCalledTimes(1);
  });
});
