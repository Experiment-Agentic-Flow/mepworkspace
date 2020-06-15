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
import { LogsFacade } from '@hcworkspace/logger';

interface TestSchema {
  license: LicenseState;
}

describe('LicenseFacade', () => {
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

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any { }
  };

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
          { provide: LogsFacade, useFactory: () => logsFacadeStub },
          { provide: TwinePersistConfigService, useValue: {} },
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

      store = TestBed.get(Store);
      facade = TestBed.get(LicenseFacade);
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

        expect(isLicenseActive).toBe(true);
        expect(isActivationComplete).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
