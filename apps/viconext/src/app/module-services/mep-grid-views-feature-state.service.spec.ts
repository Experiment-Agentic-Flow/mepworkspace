import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { MepGridViewsFeatureStateService } from './mep-grid-views-feature-state.service';

describe('MepGridViewsFeatureStateService', () => {
  let quantityTakeoffManagerFacadeStub: QuantityTakeoffManagerFacade;
  let mepAuthenticateFacadeStub: MepAuthenticateFacade;

  beforeEach(() => {
    quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade);
    spyOnAllFunctions(quantityTakeoffManagerFacadeStub);

    mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        MepGridViewsFeatureStateService,
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacadeStub },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();
  });
});
