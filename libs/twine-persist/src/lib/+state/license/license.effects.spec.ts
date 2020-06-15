import { TestBed, async } from '@angular/core/testing';
import { of, Observable, EMPTY } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { LicenseEffects } from './license.effects';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TeklaLicenseService } from '@hcworkspace/teklalicense';
import { LicenseFacade } from './license.facade';
import { hot } from '@nrwl/nx/testing';
import { ActivateLicense, LicenseActivated } from './license.actions';
import { LogsFacade } from '@hcworkspace/logger';

describe('LicenseEffects', () => {
  let actions: Observable<any>;
  let effects: LicenseEffects;

  beforeEach(() => {
    const mockTeklaLicenseService = jasmine.createSpyObj('TeklaLicenseService', ['activateLicense']);
    mockTeklaLicenseService.activateLicense.and.returnValue(of({ id: '', organizationId: '', email: '', uuid: '', productSku: '' }));

    const logsFacadeStub: LogsFacade = <any>{
      saveLog(): any { }
    };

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
        { provide: TeklaLicenseService, useValue: mockTeklaLicenseService },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: LicenseFacade, useFactory: () => ({ featureScheduleItems$: EMPTY }) },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(LicenseEffects);
  });

  describe('activateLicense$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new ActivateLicense() });
      expect(effects.activateLicense$).toBeObservable(
        hot('-a-|', { a: new LicenseActivated() })
      );
    });
  });
});
