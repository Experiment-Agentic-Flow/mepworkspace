import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';
import { CustomerEffects } from './customer.effects';
import { LoadCustomer, CustomerLoaded, CustomerSelected } from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { LogsFacade } from '@hcworkspace/logger';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/application-settings';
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
    addCustomerClaim(): any {}
  };

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any {}
  };

  const appsettingsStateService: StateService = {
    clearCompanySettings(): any {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: RestLicenseService, useFactory: () => restLicenseService },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: StateService, useFactory: () => appsettingsStateService },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(CustomerEffects);
  });

  it('loadCustomer$ should be populated when CustomerLoaded action is dispatched ', () => {
    actions$ = hot('-a-|', { a: new LoadCustomer() });
    expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded([customer]) }));
  });

  it('should call clearCompanySettings and dispatch a CustomerClaimAdded action when CustomerSelected is dispatched', () => {
    actions$ = of(new CustomerSelected(<any>{ accountId: '1234', sku: 'sku1' }));

    const restLicenseService = TestBed.get(RestLicenseService);
    const restSpy = spyOn(restLicenseService, 'addCustomerClaim').and.returnValue(of(<any>{}));

    const appsettingsStateService = TestBed.get(StateService);
    const serviceSpy = spyOn(appsettingsStateService, 'clearCompanySettings');

    let resultActions = [];
    subject.loadCustomer$.subscribe(d => resultActions.push(d));

    expect(resultActions[0]).toEqual(new CustomerClaimAdded());
    expect(restSpy).toHaveBeenCalledTimes(1);
    expect(serviceSpy).toHaveBeenCalledTimes(1);
  });
});
