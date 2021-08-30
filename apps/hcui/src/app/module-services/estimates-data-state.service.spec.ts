import { TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { EstimatesDataAccessStateService } from './estimates-data-state.service';
import { DiscriminatorIndustry, Tier, WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';

describe('EstimatesDataAccessStateService', () => {
  const wbsFacadeStub = <any>{
    getRegionalWbsReferenceDataByTierAndIndustry() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        EstimatesDataAccessStateService,
        {
          provide: WbsFacade,
          useFactory: () => wbsFacadeStub,
        },
      ],
    })
  );

  describe('getRegionalWbsReferenceDataByTierAndIndustry', () => {
    it('should call getRegionalWbsReferenceDataByTierAndIndustry with wbsTreeFilter object', () => {
      const wbsTreeFilter = <WbsTreeFilter>{
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        tier: Tier.Base,
        treeName: 'TreeName',
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTierAndIndustry');

      const service: EstimatesDataAccessStateService = TestBed.inject(EstimatesDataAccessStateService);
      service.getReferenceDataByFilter(wbsTreeFilter);

      expect(wbsFacade.getRegionalWbsReferenceDataByTierAndIndustry).toHaveBeenCalledWith(wbsTreeFilter);
    });
  });
});
