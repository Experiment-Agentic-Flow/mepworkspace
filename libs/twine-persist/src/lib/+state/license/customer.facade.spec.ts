import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';
import { CustomerEffects } from './customer.effects';
import { CustomerFacade } from './customer.facade';

import { CustomerLoaded, AddCustomerClaim } from './customer.actions';
import { initialStateCust, customerReducer } from './customer.reducer';
import { TeklaLicenseService, CustomerState, Customer } from '@hcworkspace/teklalicense';
import { LogsFacade } from '@hcworkspace/logger';
import { Router } from '@angular/router';

interface TestSchema {
  customer: CustomerState;
}

describe('CustomerFacade', () => {
  const customer: Customer = {
    profile_id: '11',
    person_id: '12',
    organization_id: '123',
    organization_name: 'test',
    profile_status: 'CanUseTeklaServices',
    profile_trimbleId: '123-ab4234-21'
  };

  let facade: CustomerFacade;
  let store: Store<TestSchema>;
  let createCustomer;

  // Function names must match TeklaLicenseService's
  const mockTeklaLicenseService = jasmine.createSpyObj('TeklaLicenseService', [
    'getCustomer',  // Fixed a typo of getCustomers
    'addCustomerClaim',
    'activateLicense'
  ]);
  mockTeklaLicenseService.addCustomerClaim.and.returnValue(of(new AddCustomerClaim(customer)));
  mockTeklaLicenseService.getCustomer.and.returnValue(of(customer));

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any { }
  };

  const router: Router = <any>{
    navigate() { }
  };

  beforeEach(() => {
    createCustomer = (): Customer => ({
      profile_id: '11',
      person_id: '12',
      organization_id: '123',
      organization_name: 'test',
      profile_status: 'CanUseTeklaServices',
      profile_trimbleId: '123-ab4234-21'
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('customer', customerReducer, { initialState: initialStateCust }),
          EffectsModule.forFeature([CustomerEffects])
        ],
        providers: [
          CustomerFacade,
          { provide: TeklaLicenseService, useValue: mockTeklaLicenseService },
          { provide: LogsFacade, useFactory: () => logsFacadeStub },
          { provide: Router, useFactory: () => router }
        ]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(CustomerFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty object with loaded == true', async done => {
      try {
        let isLoaded = await readFirst(facade.loaded$);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        isLoaded = await readFirst(facade.loaded$);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CustomerLoaded` to manually submit obj for state management
     */
    it('allCustomer$ should return the loaded obj; and loaded flag == true', async done => {
      try {
        let isLoaded = await readFirst(facade.loaded$);
        expect(isLoaded).toBe(false);

        store.dispatch(new CustomerLoaded(createCustomer('AAA')));

        isLoaded = await readFirst(facade.loaded$);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('addCustomerClaim() should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const customer = createCustomer('AAA');
        facade.addCustomerClaim(customer);
        expect(dispatchSpy).toHaveBeenCalledWith(new AddCustomerClaim(customer));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
