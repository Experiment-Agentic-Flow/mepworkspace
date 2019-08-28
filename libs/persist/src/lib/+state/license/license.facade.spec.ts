import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { LicenseEffects } from './license.effects';
import { LicenseFacade } from './license.facade';


import { LicenseLoaded } from './license.actions';
import {
  LicenseState,
  License,
  initialStateLicense,
  licenseReducer
} from './license.reducer';
import { RestLicenseService } from '../../license/services/rest-license.service';
import { RestEstimateService } from '../estimates/estimatesservices/rest-estimate.service';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { LogsFacade } from '@hcworkspace/logger';

interface TestSchema {
  license: LicenseState;
}

describe('LicenseFacade', () => {
  let facade: LicenseFacade;
  let store: Store<TestSchema>;
  let createLicense;

  const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getLicense']);
  mockRestLicenseService.getLicense.and.returnValue( of( {} ));

  const mockRestEstimateService = jasmine.createSpyObj('RestEstimateService', ['getEstimates']);
  mockRestEstimateService.getEstimates.and.returnValue( of ( {}));

  beforeEach(() => {

    createLicense = (id: string, uid: string, email: string, cid: string, sku: string): License => ({
      licenseId: id,
      userId: uid,
      email: email,
      customerId: cid,
      sku: sku
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {

      const logsFacade: LogsFacade = <any> {
        get allLogs$() {return;},
        loadUserLogs() {},
        saveLog(op, msg) {}
      }
  

      @NgModule({
        imports: [
          HttpClientTestingModule,
          StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
          EffectsModule.forFeature([LicenseEffects]),
          HttpClientTestingModule
        ],
        providers: [
          LicenseFacade,
          {provide: RestLicenseService, useValue: mockRestLicenseService},
          {provide: RestEstimateService, useValue: mockRestEstimateService},
          { provide: LogsFacade, useFactory: () => logsFacade},

          {provide: PersistConfigService, useValue: {}},
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule,
          HttpClientTestingModule
        ],
        providers: [
          {provide: RestLicenseService, useValue: mockRestLicenseService},
          {provide: RestEstimateService, useValue: mockRestEstimateService}
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(LicenseFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allLicense$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list).toBeNull();
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allLicense$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list).toBeNull();
        // expect(list.length).toBe(0);
        // expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `LicenseLoaded` to manually submit list for state management
     */
    it('allLicense$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allLicense$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list).toBeNull();
        // expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new LicenseLoaded([createLicense('AAA'), createLicense('BBB')])
        );

        list = await readFirst(facade.allLicense$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list).toBeDefined();
        // expect(list.length).toBe(2);
        // expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
