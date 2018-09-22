import { TestBed, async } from '@angular/core/testing';
import { of } from 'rxjs';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { LicenseEffects } from './license.effects';
import { LoadLicense, LicenseLoaded, LicenseSingleLoaded } from './license.actions';

describe('LicenseEffects', () => {
  let actions: Observable<any>;
  let effects: LicenseEffects;

  beforeEach(() => {

    const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getLicense']);
    mockRestLicenseService.getLicense.and.returnValue( of( new LicenseSingleLoaded({licenseId: '1', userId: '1', email: '', customerId: '', sku: ''}) ) );

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        LicenseEffects,
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(LicenseEffects);
  });

  describe('loadLicense$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadLicense() });
      expect(effects.loadLicense$).toBeObservable(
        hot('-a-|', { a: new LicenseLoaded([]) })
      );
    });
  });
});
