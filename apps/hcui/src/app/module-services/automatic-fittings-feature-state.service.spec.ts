import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { AutomaticFittingsFeatureStateService } from './automatic-fittings-feature-state.service';

describe('AutomaticFittingsFeatureStateService', () => {
  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevAutomaticFittingsPreview$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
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
