import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';
import { LicenseEffects } from './license.effects';
import { LicenseFacade } from './license.facade';
import {
  LicenseState,
  initialStateLicense,
  licenseReducer,
} from './license.reducer';
import { LicenseService, License } from '@hcworkspace/ecui/meplicense';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

interface TestSchema {
  license: LicenseState;
}

describe('LicenseFacade', () => {
  const license: License = {
    accountId: '1',
    accountName: 'Test',
    id: 'L1',
    features:['CORE_FEA'],
    uuid: '11'
  };

  let facade: LicenseFacade;
  let store: Store<TestSchema>;

  const mockTeklaLicenseService = jasmine.createSpyObj('TeklaLicenseService', ['activateLicense']);
  mockTeklaLicenseService.activateLicense.and.returnValue(of(license));

  beforeEach(() => {

  });

  describe('used in NgModule', () => {
    beforeEach(() => {

      @NgModule({
        imports: [
          StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
          EffectsModule.forFeature([LicenseEffects])
        ],
        providers: [
          LicenseFacade,
          { provide: LicenseService, useValue: mockTeklaLicenseService },
          { provide: TwinePersistConfigService, useValue: {} }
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
        ]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(LicenseFacade);
    });

    it('activate() should return all the flags', async done => {
      try {
        let isLicenseActive = await readFirst(facade.licenseActive$);
        let isActivationComplete = await readFirst(facade.activationComplete$);

        expect(isLicenseActive).toBe(false);
        expect(isActivationComplete).toBe(false);

        facade.activate();

        isLicenseActive = await readFirst(facade.licenseActive$);
        isActivationComplete = await readFirst(facade.activationComplete$);

        expect(isLicenseActive).toBe(false);
        expect(isActivationComplete).toBe(false);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
