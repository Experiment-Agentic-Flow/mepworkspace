import { CompanySettingsService } from './../../license/services/company-settings.service';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { of, EMPTY } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';
import { CustomerEffects } from './customer.effects';
import { CustomerFacade } from './customer.facade';

import { CustomerLoaded, CustomerSelected, AddCompanySettings, LoadCompanySettings } from './customer.actions';
import { CustomerState, Customer, initialStateCust, customerReducer } from './customer.reducer';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { customerQuery } from './customer.selectors';
import { CompanySettings } from '../../license/models/company-settings.model';

interface TestSchema {
  customer: CustomerState;
}

describe('CustomerFacade', () => {
  const customer: Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };

  const settings: CompanySettings = {
    region: 'UK',
    tenant: 'accountID',
    luckinsIdentifier: '123131232131'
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

  const companySettingsServiceStub: CompanySettingsService = <any>{
    getCompanySettings(): any {
      return of(settings);
    },
    addCompanySettings: function() {
      return of(settings);
    }
  };

  beforeEach(() => {
    createCustomer = (accountId: string, accountName = ''): Customer => ({
      accountId,
      accountName: accountName || `name-${accountId}`,
      expiration: '',
      licenseState: 1,
      sku: '',
      uuid: ''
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
          { provide: RestLicenseService, useValue: mockRestLicenseService },
          { provide: CompanySettingsService, useFactory: () => companySettingsServiceStub }
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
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

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allCustomer$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(1);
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

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new CustomerLoaded([createCustomer('AAA'), createCustomer('BBB')]));

        list = await readFirst(facade.allCustomer$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('region$ should return the region provided by selector from store', () => {
      const region: string = 'US';
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCustomerRegion) {
          return of(region);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);

      expect(facade.region$).toBeDefined;
      expect(facade.region$).toBeObservable;

      const emits = [];
      facade.region$.subscribe(region => {
        emits.push(region);
      });

      expect(emits[0]).toEqual(region);
    });

    it('isCustomerSettingsPending$ should return the pending value of the settings, provided by selector from store', () => {
      const isWaitingForSettings: boolean = false;
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCustomerSettingsPending) {
          return of(isWaitingForSettings);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);

      expect(facade.isCustomerSettingsPending$).toBeDefined;
      expect(facade.isCustomerSettingsPending$).toBeObservable;

      const emits = [];
      facade.isCustomerSettingsPending$.subscribe(flag => {
        emits.push(flag);
      });

      expect(emits[0]).toEqual(isWaitingForSettings);
    });

    it('addCustomerSettings() should dispatch a AddCustomerSettings action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      facade.addCustomerSettings(<any>{});

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(AddCompanySettings));
    });

    it('loadCustomerSettings() should dispatch a LoadCustomerSettings action when region is null', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      facade.loadCustomerSettings(<any>{});

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(LoadCompanySettings));
    });

    it('loadCustomerSettings() should not dispatch a LoadCustomerSettings action when region is defined', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const region: string = 'UK';
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCustomerRegion) {
          return of(region);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);
      facade.loadCustomerSettings(<any>{});

      expect(dispatchSpy.calls.first()).not.toHaveBeenCalled();
    });
  });
});
