import { TestBed } from '@angular/core/testing';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimatesStateService } from './estimates-state.service';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

describe('EstimatesStateService', () => {
  let projectsFacade: ProjectsFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;

  beforeEach(() => {
    const appSettingsConfig: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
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
      applicationSettings$: of(),
    };

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: of('123456'),
      selectedProject$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });
    spyOnAllFunctions(livecountConnectLicenseService);

    TestBed.configureTestingModule({
      providers: [
        EstimatesStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade) },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade) },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
      ],
    });
  });

  describe('setProjectId()', () => {
    it('should call selectProject()', () => {
      const stateService = TestBed.inject(EstimatesStateService);
      stateService.setProjectId('test');

      expect(projectsFacade.selectProject).toHaveBeenCalledOnceWith('test');
    });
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

  it('should set "isEUContent$" value as false by default', () => {
    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.isEUContent$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeFalsy();
  });

  it('should set "featureMCAALabor$" value as false by default', () => {
    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.featureMCAALabor$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeFalsy();
  });

  it('should set "isCHLicense$" value as false by default', () => {
    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.isCHLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeFalsy();
  });

  it('should set "isUkLicense$" value as false by default', () => {
    const emits = [];
    const subject = TestBed.inject(EstimatesStateService);
    subject.isUkLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeFalsy();
  });

  [true, false].forEach((testCase) => {
    it('should set featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_DEV_Breadcrumbs: testCase } as FeatureToggleData);
      const subject: EstimatesStateService = TestBed.inject(EstimatesStateService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testCase);
    });
  });
});
