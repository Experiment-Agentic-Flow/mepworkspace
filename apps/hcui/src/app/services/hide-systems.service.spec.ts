import { Region, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import { TestBed } from '@angular/core/testing';

import { HideSystemsService } from './hide-systems.service';
import { EMPTY, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('HideSystemsService', () => {
  let service: HideSystemsService;
  const licenseFacadeStub = <any>{
    get featureFlagData$() {
      return EMPTY;
    }
  };
  const estimatesFacadeStub = <any>{
    get selectedEstimateRegion$() {
      return EMPTY;
    },
    get selectedEstimateIndustry$() {
      return EMPTY;
    }
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub
        }
      ]
    })
  );

  beforeEach(() => {
    service = TestBed.inject(HideSystemsService);
  });

  using
    .cases(
      ['UK', 'Mechanical', true, true],
      ['CH', 'Mechanical', true, true],
      ['CA', 'Electrical', true, true],
      ['US', 'Electrical', true, true],
      ['UK', 'Electrical', false, false],
      ['CH', 'Electrical', false, false],
      ['US', 'Mechanical', true, false],
      ['CA', 'Mechanical', true, false]
    )
    .it(
      'checkHideSystems() should return the result based on provided region, industry and TruEst_Hide_Systems flag',
      (region: Region, industry: DiscriminatorIndustry, hideSystems: boolean, result: boolean) => {
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of({ TruEst_Hide_Systems: hideSystems }));

        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        spyOnProperty(estimatesFacade, 'selectedEstimateRegion$').and.returnValue(of(region));
        spyOnProperty(estimatesFacade, 'selectedEstimateIndustry$').and.returnValue(of(industry));

        const emits = [];
        service.checkHideSystems().subscribe((res: boolean) => emits.push(res));

        expect(emits[0]).toEqual(result);
      }
    );
});
