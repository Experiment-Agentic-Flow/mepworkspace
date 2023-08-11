import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { AutomaticFittingsFeatureStateService } from './automatic-fittings-feature-state.service';

describe('AutomaticFittingsFeatureStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevAutomaticFittingsPreview$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AutomaticFittingsFeatureStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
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
});
