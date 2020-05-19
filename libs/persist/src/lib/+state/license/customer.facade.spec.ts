import { CompanySettingsService } from '../../../../../application-settings/src/lib/services/company-settings.service';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { of, EMPTY } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';
import { CustomerEffects } from './customer.effects';
import { CustomerFacade } from './customer.facade';

import { CustomerLoaded, CustomerSelected, LoadCompanySettings, BuildCompanySettings } from './customer.actions';
import { initialStateCust, customerReducer } from './customer.reducer';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { customerQuery } from './customer.selectors';
import { LogsFacade } from '@hcworkspace/logger';
import { Router } from '@angular/router';
import { RegionalSettingsService } from '../../../../../application-settings/src/lib/services/regional-settings.service';
import { CustomerState, Customer, CompanySettings, UKSettings } from '@hcworkspace/data-models/estimate-models';

interface TestSchema {
  customer: CustomerState;
}

describe('CustomerFacade', () => {
  const customer: Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'SUB-TRIMMET-BR-12M',
    uuid: 'uuid'
  };

  const settings: CompanySettings = {
    region: 'US',
    tenant: 'accountID',
    regionSettings: <UKSettings> {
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

  const companySettingsServiceStub: CompanySettingsService = <any>{
    getCompanySettings(): any {
      return of(settings);
    },
    addCompanySettings: function() {
      return of(settings);
    }
  };

  const regionalSettingsServiceStub: RegionalSettingsService = <any>{
    buildSettings(): any {
      return of(<any>{});
    },
  };

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any {}
  };

  const router: Router = <any>{
    navigate() {}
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
          { provide: CompanySettingsService, useFactory: () => companySettingsServiceStub },
          { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
          { provide: LogsFacade, useFactory: () => logsFacadeStub },
          { provide: Router, useFactory: () => router }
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

    it('companySettings$ should return the company settings provided by selector from store', () => {
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCompanySettings) {
          return of(settings);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);

      expect(facade.companySettings$).toBeDefined;
      expect(facade.companySettings$).toBeObservable;

      const emits = [];
      facade.companySettings$.subscribe(companySettings => {
        emits.push(companySettings);
      });

      expect(emits[0]).not.toBeNull();
      expect(emits[0].region).toEqual(settings.region);
      expect(emits[0].regionSettings).toEqual(settings.regionSettings);
      expect(emits[0].tenant).toEqual(settings.tenant);
    });

    it('isCompanySettingsPending$ should return the pending value of the settings, provided by selector from store', () => {
      const isWaitingForSettings: boolean = false;
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCompanySettingsPending) {
          return of(isWaitingForSettings);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);

      expect(facade.isCompanySettingsPending$).toBeDefined;
      expect(facade.isCompanySettingsPending$).toBeObservable;

      const emits = [];
      facade.isCompanySettingsPending$.subscribe(flag => {
        emits.push(flag);
      });

      expect(emits[0]).toEqual(isWaitingForSettings);
    });

    it('addCompanySettings() should dispatch a BuildCompanySettings action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      facade.addCompanySettings(<any>{});

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(BuildCompanySettings));
    });

    it('loadCompanySettings() should dispatch a LoadCompanySettings action when region is null', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCompanySettings) {
          return of(<any>{ region: null });
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);
      facade.loadCompanySettings(<any>{});

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(LoadCompanySettings));
    });

    it('loadCompanySettings() should not dispatch a LoadCompanySettings action when region is defined', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getCompanySettings) {
          return of(<any>{ region: settings.region });
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);
      facade.loadCompanySettings(<any>{});

      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('region$ should return the region provided by selector from store', () => {
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getRegion) {
          return of(settings.region);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);

      const emits = [];
      facade.region$.subscribe(region => {
        emits.push(region);
      });

      expect(emits[0]).not.toBeNull();
      expect(emits[0]).toEqual(settings.region);
    });

    it('sku$ should return the sku provided by selector from store', () => {
      spyOn(store, 'select').and.callFake(selector => {
        if (selector === customerQuery.getSku) {
          return of(customer.sku);
        }
        return EMPTY;
      });

      facade = new CustomerFacade(store);

      const emits = [];
      facade.sku$.subscribe(sku => {
        emits.push(sku);
      });

      expect(emits[0]).not.toBeNull();
      expect(emits[0]).toEqual(customer.sku);
    });
  });
});
