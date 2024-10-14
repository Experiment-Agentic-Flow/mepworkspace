import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { LivecountJobsFeatureStateService } from './livecount-jobs-feature-state.service';

describe('LivecountJobsFeatureStateService', () => {
  let estimatesFacade: EstimatesFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let featureFlagsApi: FeatureFlagsApi;
  let projectsFacade: ProjectsFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      allEstimatesInfo$: EMPTY,
      isSpinnerVisible$: EMPTY,
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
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
          },
        }),
      ],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const subject = TestBed.inject(LivecountJobsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should load all estimates', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    jest.spyOn(estimatesFacade, 'loadAllEstimatesInfo');
    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    service.loadAllEstimates();

    expect(estimatesFacade.loadAllEstimatesInfo).toHaveBeenCalled();
  });

  it('should create Estimate', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    jest.spyOn(estimatesFacade, 'createEstimate');

    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    const estimate = { id: '123', projectId: '1234' } as Estimate;
    service.createEstimate(estimate);

    expect(estimatesFacade.createEstimate).toHaveBeenCalledTimes(1);
    expect(estimatesFacade.createEstimate).toHaveBeenCalledWith(estimate);
    expect(projectsFacade.selectProject).toHaveBeenCalledTimes(1);
    expect(projectsFacade.selectProject).toHaveBeenCalledWith('1234');
  });

  it('should select Estimate', () => {
    const selectedEstimateId: string = '123456';
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    jest.spyOn(estimatesFacade, 'selectEstimate');

    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    service.selectEstimate(selectedEstimateId);

    expect(estimatesFacade.selectEstimate).toHaveBeenCalledTimes(1);
    expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith(selectedEstimateId);
  });
});
