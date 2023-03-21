import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedStylesFeatureStateService } from './shared-styles-feature-state.service';

describe('SharedStylesFeatureStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureFlagData$: EMPTY,
  });

  const estimatesFacadeStub = MockService(EstimatesFacade, {
    selectedEstimateId$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedStylesFeatureStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedStylesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('isIndustrySelectionEnabled$ should provide whether industry selection is enabled', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_DEV_DiffLevelsStyles: true });

    let result;
    const subject = TestBed.inject(SharedStylesFeatureStateService);
    subject.isIndustrySelectionEnabled$.subscribe(
      (isIndustrySelectionEnabled) => (result = isIndustrySelectionEnabled)
    );

    expect(result).toEqual(true);
  });

  it('estimateId$ should provide the selected estimate id', () => {
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
    estimatesFacadeStub.selectedEstimateId$ = of('MOCK_ESTIMATE_ID');

    let result;
    const subject = TestBed.inject(SharedStylesFeatureStateService);
    subject.estimateId$.subscribe((estimateId) => (result = estimateId));

    expect(result).toEqual('MOCK_ESTIMATE_ID');
  });
});
