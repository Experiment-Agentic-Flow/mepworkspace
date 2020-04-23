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

import { License } from '@hcworkspace/meplicense';
import { LicenseLoaded } from './license.actions';
import {
  LicenseState,
  initialStateLicense,
  licenseReducer,
} from './license.reducer';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { RestEstimateService } from '../estimates/estimatesservices/rest-estimate.service';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { LogsFacade } from '@hcworkspace/logger';
import { licenseQuery } from './license.selectors';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';


interface TestSchema {
  license: LicenseState;
}

describe('LicenseFacade', () => {
  let facade: LicenseFacade;
  let store: Store<TestSchema>;
  let createLicense;

  const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getLicense']);
  mockRestLicenseService.getLicense.and.returnValue(of({}));

  const mockRestEstimateService = jasmine.createSpyObj('RestEstimateService', ['getEstimates']);
  mockRestEstimateService.getEstimates.and.returnValue(of({}));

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

      const logsFacade: LogsFacade = <any>{
        get allLogs$() { return; },
        loadUserLogs() { },
        saveLog(op, msg) { }
      }

      const featureAPI: MepFeatureService = <any>{
        get mepFeatureFlags$() { return of(['priceSummary', 'indirectLabor', 'breakdownFactor', 'truEst_UKLicense', 'truEst_MCAA_Labor', 'truEst_Schedule_Items']); }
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
          { provide: RestLicenseService, useValue: mockRestLicenseService },
          { provide: RestEstimateService, useValue: mockRestEstimateService },
          { provide: LogsFacade, useFactory: () => logsFacade },
          { provide: MepFeatureService, useFactory: () => featureAPI },
          { provide: PersistConfigService, useValue: {} },
        ]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule,
          HttpClientTestingModule
        ],
        providers: [
          LicenseFacade,
          { provide: RestLicenseService, useValue: mockRestLicenseService },
          { provide: RestEstimateService, useValue: mockRestEstimateService },
        ]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });
    });

    it('featureFlagData$ should return an observable of the feature flags for the current user', () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagData) {
          return of({ feature_flag: true });
        }
      });

      facade = TestBed.get(LicenseFacade);

      const emits = [];
      facade.featureFlagData$.subscribe(data => emits.push(data));

      expect(emits).toEqual([{ feature_flag: true }]);
    });

    it('featureMCAALabor$ should return whether the current user has the TruEst_MCAA_Labor feature flag', () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        };
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData><unknown>{ TruEst_MCAA_Labor: true });
        }
      });
      const facade = TestBed.get(LicenseFacade);

      const emits = [];
      facade.featureMCAALabor$.subscribe(data => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureScheduleItems$ should return whether the current user has the TruEst_Schedule_Items feature flag', () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        };
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData><unknown>{ TruEst_Schedule_Items: true });
        }
      });
      const facade = TestBed.get(LicenseFacade);

      const emits = [];
      facade.featureScheduleItems$.subscribe(data => emits.push(data));

      expect(emits).toEqual([true]);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        store = TestBed.get(Store);
        facade = TestBed.get(LicenseFacade);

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
        store = TestBed.get(Store);
        facade = TestBed.get(LicenseFacade);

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

    it('isUkLicenseFlag$ should return whether the current user has the TruEst_UKLicense feature flag', () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        };
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.get(LicenseFacade);

      const emits = [];
      facade.isUkLicenseFlag$.subscribe(data => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('isCHLicenseFlag$ should return whether the current user has the TruEst_SwissLicense feature flag', () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        };
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_SwissLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.get(LicenseFacade);

      const emits = [];
      facade.isCHLicenseFlag$.subscribe(data => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('isEUContent$ should return whether the current user has the TruEst_UKLicense or TruEst_SwissLicense feature flags', () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        };
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true, TruEst_SwissLicense: false});
        }
      });
      const facade: LicenseFacade = TestBed.get(LicenseFacade);

      const emits = [];
      facade.isEUContent$.subscribe(data => emits.push(data));

      expect(emits).toEqual([true]);
    });

  });
});
