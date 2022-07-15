import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from 'jasmine-marbles';
import { CustomerEffects } from './customer.effects';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError
} from './customer.actions';
import { LicenseService, Customer } from '@hcworkspace/ecui/meplicense';
import { Router } from '@angular/router';

describe('CustomerEffects', () => {
  const customer: Customer = {
    id: '11',
    name: 'test',
    ebsAccountNumber: '',
    licenseType: 'emsNamed'
  };

  let actions$: Observable<any>;
  let subject: CustomerEffects;
  const mockLicenseService = jasmine.createSpyObj('LicenseService', [
    'getCustomer',
    'addCustomerClaim',
    'activateLicense'
  ]);

  const router: Router = <any>{
    navigate() { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: LicenseService, useValue: mockLicenseService },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.inject(CustomerEffects);
  });

  describe('loadCustomer$', () => {
    it('should work', () => {
      mockLicenseService.getCustomer.and.returnValue(of(customer) as any);

      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded(customer) }));
    });

    it('should emit an appropriate action error', () => {
      const response = cold("#", null, { error: 500 })
      mockLicenseService.getCustomer.and.returnValue(response as any);

      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoadError({ error: 500 }) }));
    });
  });

});
