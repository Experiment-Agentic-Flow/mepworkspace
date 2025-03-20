import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from './content-view-type.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ContentViewTypeService', () => {
  const featureFlagsApi = {
    isUkLicenseFlag$: EMPTY,
    isCHLicenseFlag$: EMPTY,
  };
  const estimatesFacade = {
    selectedEstimateIndustry$: EMPTY,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        ContentViewTypeService,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: EstimatesFacade, useValue: estimatesFacade },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(ContentViewTypeService);
    expect(subject).toBeTruthy();
  });

  it('should return a ContentViewType of UK when the region is UK', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = of(true);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(undefined);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.UK);
  });

  it('should return a ContentViewType of NAMechanical when the region is North America and the estimate industry set to Mechanical', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = of(false);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.NAMechanical);
  });

  it('should return a ContentViewType of NAElectrical when the region is North America and the estimate industry set to Electrical', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = of(false);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.NAElectrical);
  });
});
