import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsConfig, ApplicationSettingsConfigService, ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimatesStateService } from './estimates-state.service';
import { hot } from 'jasmine-marbles';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';

describe('EstimatesStateService', () => {
  beforeEach(() => {
    const appSettingsConfig: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicense$: of(),
      isCHLicense$: of(),
      featureMCAALabor$: of(),
      isEUContent$: of(),
      featureFlagData$: of(),
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      get region$() {
        return EMPTY;
      },
      get industry$() {
        return EMPTY;
      },
      companySettings$: of()
    };

    const projectsFacadeStub: ProjectsFacade = <any>{
      selectedProjectId$: of("123456")
    }

    TestBed.configureTestingModule({
      providers: [
        EstimatesStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade) },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade) },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    });
  });

  it('should call selectProject()', () => {
    const stateService = TestBed.inject(EstimatesStateService);
    stateService.setProjectId('test');

    expect(stateService).toBeTruthy();
  });

  describe('featureCreateJobs$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { LC_CreateJobs: value } });
        const subject = TestBed.inject(EstimatesStateService);
        expect(subject.featureCreateJobs$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag from the license facade featureFlagData', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_UKLicense: false, TruEst_SwissLicense: true });

    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.isEUContent$.subscribe(e => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "featureMCAALabor$" to value of "featureMCAALabor$" flag from the license facade featureFlagData', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_MCAA_Labor: true });

    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.featureMCAALabor$.subscribe(e => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isCHLicense$" to value of "isCHLicense$" flag from the license facade featureFlagData', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_SwissLicense: true });

    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.isCHLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isUkLicense$" to value of "isUkLicense$" flag from the license facade featureFlagData', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_UKLicense: true });

    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.isUkLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });
});
