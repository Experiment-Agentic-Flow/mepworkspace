import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { LicenseEffects } from './license.effects';
import { LicenseSingleLoaded, LoadSingleLicense } from './license.actions';
import { RestLicenseService } from '../../license/services/rest-license.service';
import { RestConfigureService } from '../../config/services/rest-configure.service';

describe('LicenseEffects', () => {
  let actions: Observable<any>;
  let effects: LicenseEffects;

  beforeEach(() => {

    const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getLicense']);
    // mockRestLicenseService.getLicense.and.returnValue( of( {licenseId: '1', userId: '1', email: '', customerId: '', sku: ''} ) );
    mockRestLicenseService.getLicense.and.returnValue( of( {licenseId: '', userId: '', email: '', customerId: '', sku: ''} ) );

    const mockRestConfigService = jasmine.createSpyObj('RestConfigureService', ['saveConfigureMaterialsandItemsSeed']);
    mockRestConfigService.saveConfigureMaterialsandItemsSeed.and.returnValue(of({}));


    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        LicenseEffects,
        DataPersistence,
        {provide: RestLicenseService, useValue: mockRestLicenseService},
        {provide: RestConfigureService, useValue: mockRestConfigService},
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(LicenseEffects);
  });

  describe('loadLicense$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSingleLicense('customer-id', 'sku') });
      expect(effects.loadLicense$).toBeObservable(
         hot('-a-|', { a: new LicenseSingleLoaded( {licenseId: '', userId: '', email: '', customerId: '', sku: ''}) })
      );
    });
  });
});
