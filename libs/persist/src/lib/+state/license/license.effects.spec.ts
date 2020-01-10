import { TestBed, async } from '@angular/core/testing';
import { of, Observable, EMPTY } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';
import { LicenseEffects } from './license.effects';
import { LicenseSingleLoaded, LoadSingleLicense } from './license.actions';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { LogsFacade, LoggerConfig } from '@hcworkspace/logger';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { LicenseFacade } from './license.facade';

const loggerConfig: LoggerConfig = <any>{};

let logsFacade: LogsFacade = <any>{
  saveLog() { }
};
describe('LicenseEffects', () => {
  let actions: Observable<any>;
  let effects: LicenseEffects;

  beforeEach(() => {
    const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getLicense']);
    mockRestLicenseService.getLicense.and.returnValue(of({ licenseId: '', userId: '', email: '', customerId: '', sku: '' }));

    const mockRestFeatureService = jasmine.createSpyObj('RestFeatureService', ['requestFeatureFlags']);
    mockRestFeatureService.requestFeatureFlags.and.returnValue(of({
      priceSummary: true,
      indirectLabor: true,
      breakdownFactor: true,
      truEst_UKLicense: true,
      truEst_Drawings_PhysicalDrawingList: true,
      truEst_MCAA_Labor: true,
      truEst_Schedule_Items: true
    }));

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
        { provide: LoggerConfig, useFactory: () => loggerConfig },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: RestLicenseService, useValue: mockRestLicenseService },
        { provide: MepFeatureService, useValue: mockRestFeatureService },
        { provide: LicenseFacade, useFactory: () => ({ featureScheduleItems$: EMPTY }) },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(LicenseEffects);
  });

  describe('loadLicense$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSingleLicense("custId", "sku") });
      expect(effects.loadLicense$).toBeObservable(
        hot('-a-|', { a: new LicenseSingleLoaded({ licenseId: '', userId: '', email: '', customerId: '', sku: '' }) })
      );
    });
  });
});
