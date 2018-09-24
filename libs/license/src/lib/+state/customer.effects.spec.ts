import { User } from './customer.reducer';
import { TestBed, async } from '@angular/core/testing';
import { of } from 'rxjs';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CustomerEffects } from './customer.effects';
import { LoadCustomer, CustomerLoaded, UserCustomerCreated, CustomerSelected } from './customer.actions';
import { RestLicenseService } from '../services/rest-license.service';

describe('CustomerEffects', () => {
  let actions: Observable<any>;
  let effects: CustomerEffects;

  beforeEach(() => {

    const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['addUser', 'saveCustomer', 'getCustomers']);
    mockRestLicenseService.addUser.and.returnValue( of( new UserCustomerCreated() ) );
    mockRestLicenseService.saveCustomer.and.returnValue( of(new CustomerSelected('id')) );
    // mockRestLicenseService.getCustomers.and.returnValue( of([ new CustomerLoaded([{id: 'id', name: 'name', users: [], adminUsers: []}]) ]) );
    mockRestLicenseService.getCustomers.and.returnValue( of( new CustomerLoaded([]  )));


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
        // hot('-a-|', { a: new CustomerLoaded([{id: 'id', name: 'name', users: [], adminUsers: []}]) })
        hot('-a-|', { a: new CustomerLoaded([]) })        
      );
    });
  });
});
