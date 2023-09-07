import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { AutomaticFittingsFeatureStateService } from './automatic-fittings-feature-state.service';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('AutomaticFittingsFeatureStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevAutomaticFittingsPreview$: EMPTY,
  });

  const coreTakeoffFacadeStub = MockService(CoreTakeoffFacade, { measureReadOnly$: EMPTY });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AutomaticFittingsFeatureStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
        {
          provide: CoreTakeoffFacade,
          useFactory: () => coreTakeoffFacadeStub,
        },
      ],
    });
  });

  it('should set featureDevAutomaticFittingsPreview$ with the featureDevAutomaticFittingsPreview$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevAutomaticFittingsPreview$ = of(true);

    const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
    let result = false;
    service.featureDevAutomaticFittingsPreview$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  [true, false].forEach((testcase) => {
  it('should set measureReadOnly$ with the measureReadOnly$ from CoreTakeoffFacade', () => {
    const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
    coreTakeoffFacade.measureReadOnly$ = of(testcase);

    const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
    let result = false;
    service.measureReadOnly$.subscribe((res) => (result = res));

    expect(result).toEqual(testcase);
  });
});
});
