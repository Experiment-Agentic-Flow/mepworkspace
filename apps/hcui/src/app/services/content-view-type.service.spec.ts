import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from './content-view-type.service';

describe('ContentViewTypeService', () => {
  const licenseFacade = {
    isUkLicenseFlag$: EMPTY,
    isCHLicenseFlag$: EMPTY,
  };
  const estimatesFacade = {
    selectedEstimateIndustry$: EMPTY,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(ContentViewTypeService);
    expect(subject).toBeTruthy();
  });

  it('should return a ContentViewType of UK when the region is UK', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(false);
    licenseFacade.isUkLicenseFlag$ = of(true);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(undefined);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.UK);
  });

  it('should return a ContentViewType of Swiss when the region is Swiss', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);
    licenseFacade.isUkLicenseFlag$ = of(false);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(undefined);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.Swiss);
  });

  it('should return a ContentViewType of NAMechanical when the region is North America and the estimate industry set to Mechanical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(false);
    licenseFacade.isUkLicenseFlag$ = of(false);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.NAMechanical);
  });

  it('should return a ContentViewType of NAElectrical when the region is North America and the estimate industry set to Electrical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(false);
    licenseFacade.isUkLicenseFlag$ = of(false);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentViewTypeService);
    const emits = [];
    subject.viewType$.subscribe((viewType) => emits.push(viewType));
    expect(emits[0]).toEqual(ContentViewType.NAElectrical);
  });
});
