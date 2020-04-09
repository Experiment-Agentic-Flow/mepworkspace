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
import {
  LicenseState,
  initialStateLicense,
  licenseReducer,
} from './license.reducer';
import { TeklaLicenseService, License } from '@hcworkspace/teklalicense';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

interface TestSchema {
  license: LicenseState;
}

// TODO: fix this
xdescribe('LicenseFacade', () => {
  const license: License = {
    id: '1',
    uuid: '11',
    organizationId: '111',
    productSku: 'Twine',
    leaseToken: 'asd3e4',
    expires: new Date(),
    refreshExpiration: new Date(),
    issuedAt: new Date(),
    lastTeklaValidation: new Date()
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
          { provide: TeklaLicenseService, useValue: mockTeklaLicenseService },
          { provide: TwinePersistConfigService, useValue: {} },
        ]
      })

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule
        ]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(LicenseFacade);
    });

    it('activate() should return all the flags', async done => {
      try {
        let isLicenseActive = await readFirst(facade.licenseActive$);
        let isLoaded = await readFirst(facade.loaded$);
        let isActivationComplete = await readFirst(facade.activationComplete$);

        expect(isLicenseActive).toBe(false);
        expect(isLoaded).toBe(false);
        expect(isActivationComplete).toBe(false);

        facade.activate();

        expect(isLicenseActive).toBe(true);
        expect(isLoaded).toBe(true);
        expect(isActivationComplete).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
