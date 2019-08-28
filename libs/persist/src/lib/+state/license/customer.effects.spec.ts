import { Customer } from './customer.reducer';
import { TestBed, async } from '@angular/core/testing';
import { of ,  Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CustomerEffects } from './customer.effects';
import { LoadCustomer, CustomerLoaded, CustomerSelected } from './customer.actions';
import { RestLicenseService } from '../../license/services/rest-license.service';

describe('CustomerEffects', () => {
  const customer : Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };

  let actions: Observable<any>;
  let effects: CustomerEffects;
  const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['addUser', 'saveCustomer', 'getCustomers']);
  mockRestLicenseService.saveCustomer.and.returnValue( of(new CustomerSelected(customer)) );
  mockRestLicenseService.getCustomers.and.returnValue( of( [customer] ));

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        CustomerEffects,
        DataPersistence,
        {provide: RestLicenseService, useValue: mockRestLicenseService},
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(CustomerEffects);
  });

  describe('loadCustomer$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCustomer() });
      expect(effects.loadCustomer$).toBeObservable(
        hot('-a-|', { a: new CustomerLoaded([customer]) })
      );
    });
  });
});
