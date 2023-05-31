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
        // { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        // { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedStylesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('estimateId$ should provide the selected estimate id', () => {
    let result;
    const subject = TestBed.inject(SharedStylesFeatureStateService);
    subject.estimateId$.subscribe((estimateId) => (result = estimateId));

    expect(result).toEqual('676f2833-434f-49f4-81d9-3537c34a69e5');
  });
});
