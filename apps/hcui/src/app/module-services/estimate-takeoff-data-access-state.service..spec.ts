import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateTakeoffDataAccessStateService } from './estimate-takeoff-data-access-state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MockService } from 'ng-mocks';

describe('EstimateTakeoffDataAccessStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevPriceLabourUnit$: EMPTY,
  });

  const estimatesFacadeStub = <any>{
    get selectedEstimate$() {
      return EMPTY;
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
        {
          provide: HcuiEstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
      ],
    })
  );

  it('should set isPriceLaborSplitEnabled$ with the featureDevPriceLabourUnit$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevPriceLabourUnit$ = of(true);

    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    let result = false;
    service.isPriceLaborSplitEnabled$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });
});
