import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { LivecountJobsFeatureStateService } from './livecount-jobs-feature-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

describe('LivecountJobsFeatureStateService', () => {
  let estimatesFacade: EstimatesFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let licenseFacade: LicenseFacade;
  let projectsFacade: ProjectsFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      allEstimates$: EMPTY,
      isSpinnerVisible$: EMPTY,
    });

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });
    spyOnAllFunctions(livecountConnectLicenseService);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      applicationSettings$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade}
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LivecountJobsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should load all estimates', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOn(estimatesFacade, 'loadAll');
    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    service.loadAllEstimates();

    expect(estimatesFacade.loadAll).toHaveBeenCalled();
  });

  describe('featureCreateJobs$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { LC_CreateJobs: value } });
        const subject = TestBed.inject(LivecountJobsFeatureStateService);
        expect(subject.featureCreateJobs$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should create Estimate', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOn(estimatesFacade, 'createEstimate');

    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    service.createEstimate({id: '123', projectId: '1234'} as any);

    expect(estimatesFacade.createEstimate).toHaveBeenCalled();
    expect(projectsFacade.selectProject).toHaveBeenCalledOnceWith('1234');

  });

  it('should select Estimate', () => {
    const selectedEstimateId: string = '123456';
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOn(estimatesFacade, 'selectEstimate');

    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    service.selectEstimate(selectedEstimateId);

    expect(estimatesFacade.selectEstimate).toHaveBeenCalledOnceWith(selectedEstimateId);
  });
});
