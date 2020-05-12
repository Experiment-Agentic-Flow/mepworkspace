import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';
import { CustomerEffects } from './customer.effects';
import {
  LoadCustomer,
  CustomerLoaded,
  AddCustomerClaim,
  CustomerLoadError
} from './customer.actions';
import { TeklaLicenseService, Customer } from '@hcworkspace/teklalicense';
import { Router } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { CustomerClaimAdded } from './license.actions';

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
  const mockTeklaLicenseService = jasmine.createSpyObj('TeklaLicenseService', [
    'getCustomers',
    'addCustomerClaim',
    'activateLicense'
  ]);

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any { }
  };

  const router: Router = <any>{
    navigate() { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: TeklaLicenseService, useValue: mockTeklaLicenseService },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(CustomerEffects);
  });

  describe('loadCustomer$', () => {
    it('should work', () => {
      mockTeklaLicenseService.getCustomers.and.returnValue(of(customer));

      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded(customer) }));
    });

    it('should emit an appropriate action error', () => {
      const response = cold("#", null, { error: 'Error' })
      mockTeklaLicenseService.getCustomers.and.returnValue(response);

      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoadError({ error: 'Error' }) }));
    });
  });

  describe('addCustomerClaim$', () => {
    it('should emit actions for TeklaLicenseService add claim', () => {
      mockTeklaLicenseService.addCustomerClaim.and.returnValue(of(new AddCustomerClaim(customer)));

      actions$ = hot('-a', { a: new AddCustomerClaim(<any>{ customer: { organization_name: 'Twine test' } }) });
      expect(subject.addCustomerClaim$).toBeObservable(hot('-a', { a: new CustomerClaimAdded() }));
    });
  });
});
