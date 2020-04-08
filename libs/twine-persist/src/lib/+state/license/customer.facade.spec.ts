import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { of, EMPTY } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';
import { CustomerEffects } from './customer.effects';
import { CustomerFacade } from './customer.facade';

import { CustomerLoaded, CustomerSelected } from './customer.actions';
import { initialStateCust, customerReducer } from './customer.reducer';
import { TeklaLicenseService, CustomerState, Customer } from '@hcworkspace/teklalicense';
import { customerQuery } from './customer.selectors';
import { LogsFacade } from '@hcworkspace/logger';
import { Router } from '@angular/router';
import { CompanySettings, UKSettings } from '@hcworkspace/data-models/estimate-models';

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

  const settings: CompanySettings = {
    region: 'US',
    tenant: 'accountID',
    regionSettings: <UKSettings>{
      luckinsIdentifier: "1234",
      contractManagementEnabled: true
    }
  };

  let facade: CustomerFacade;
  let store: Store<TestSchema>;
  let createCustomer;

  const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', [
    'addUser',
    'saveCustomer',
    'getCustomers'
  ]);
  mockRestLicenseService.saveCustomer.and.returnValue(of(new CustomerSelected(customer)));
  mockRestLicenseService.getCustomers.and.returnValue(of([customer]));

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any { }
  };

  const router: Router = <any>{
    navigate() { }
  };

  beforeEach(() => {
    createCustomer = (accountId: string, accountName = ''): Customer => ({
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
          { provide: TeklaLicenseService, useValue: mockRestLicenseService },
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
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allCustomer$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allCustomer$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list).toBeDefined();
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CustomerLoaded` to manually submit list for state management
     */
    it('allCustomer$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCustomer$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(isLoaded).toBe(false);

        store.dispatch(new CustomerLoaded(createCustomer('AAA')));

        list = await readFirst(facade.allCustomer$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list).toBeDefined();
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
