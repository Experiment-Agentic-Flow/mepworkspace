import { TestBed } from '@angular/core/testing';
import { of, Observable, EMPTY } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { LicenseEffects } from './license.effects';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LicenseService } from '@hcworkspace/ecui/meplicense';
import { LicenseFacade } from './license.facade';
import { hot } from '@nrwl/angular/testing';
import { ActivateLicense } from './license.actions';

describe('LicenseEffects', () => {
  let actions: Observable<any>;
  let effects: LicenseEffects;

  beforeEach(() => {
    const mockLicenseService = jasmine.createSpyObj('LicenseService', ['activateLicense']);
    mockLicenseService.activateLicense.and.returnValue(of({ id: '', organizationId: '', email: '', uuid: '', productSku: '' }) as any);

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule
      ],
      providers: [
        LicenseEffects,
        DataPersistence,
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: LicenseService, useValue: mockLicenseService },
        { provide: LicenseFacade, useFactory: () => ({ featureScheduleItems$: EMPTY }) },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.inject(LicenseEffects);
  });

  describe('activateLicense$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new ActivateLicense() });
    });
  });
});
