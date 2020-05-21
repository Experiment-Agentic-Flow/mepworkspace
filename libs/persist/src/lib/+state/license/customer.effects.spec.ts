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
  const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', [
    'addUser',
    'saveCustomer',
    'getCustomers'
  ]);
  mockRestLicenseService.saveCustomer.and.returnValue(of(new CustomerSelected(customer)));
  mockRestLicenseService.getCustomers.and.returnValue(of([customer]));

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: RestLicenseService, useValue: mockRestLicenseService },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(CustomerEffects);
  });

  describe('loadCustomer$', () => {
    it('should work', () => {
      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded([customer]) }));
    });
  });
});
