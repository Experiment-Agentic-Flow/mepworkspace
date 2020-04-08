import { TestBed } from '@angular/core/testing';
import { of, Observable, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold, getTestScheduler } from '@nrwl/nx/testing';
import { CustomerEffects } from './customer.effects';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerSelected
} from './customer.actions';
import { TeklaLicenseService, Customer } from '@hcworkspace/teklalicense';
import { Router } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';

describe('CustomerEffects', () => {
  const customer: Customer = {
    profile_id: '11',
    person_id: '12',
    organization_id: '123',
    organization_name: 'test',
    profile_status: 'CanUseTeklaServices',
    profile_trimbleId: '123-ab4234-21'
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

  const router: Router = <any>{
    navigate() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: TeklaLicenseService, useValue: mockRestLicenseService },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(CustomerEffects);
  });

  // TODO: fix this
  xdescribe('loadCustomer$', () => {
    it('should work', () => {
      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded(customer) }));
    });
  });
});
