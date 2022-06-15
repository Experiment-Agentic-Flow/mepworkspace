import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateTakeoffDataAccessStateService } from './estimate-takeoff-data-access-state.service';
import { MockService } from 'ng-mocks';

describe('EstimateTakeoffDataAccessStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureLengthCountAssemblies$: EMPTY,
    featureDevPriceLabourUnit$: EMPTY,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    })
  );

  it('should set isLengthCountAssembliesEnabled$ with the featureLengthCountAssemblies$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureLengthCountAssemblies$ = of(true);

    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    let result = false;
    service.isLengthCountAssembliesEnabled$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  it('should set isLengthCountAssembliesEnabled$ with the featureLengthCountAssemblies$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevPriceLabourUnit$ = of(true);

    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    let result = false;
    service.isPriceLaborSplitEnabled$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });
});
