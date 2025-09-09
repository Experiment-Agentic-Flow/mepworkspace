import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MepGridViewsFeatureStateService } from './mep-grid-views-feature-state.service';

describe('MepGridViewsFeatureStateService', () => {
  let quantityTakeoffManagerFacadeStub: QuantityTakeoffManagerFacade;
  let customerFacade: CustomerFacade;

  beforeEach(() => {
    quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade);
    spyOnAllFunctions(quantityTakeoffManagerFacadeStub);

    customerFacade = MockService(CustomerFacade, {
      selectedCustomerId$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        MepGridViewsFeatureStateService,
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacadeStub },
        {
          provide: CustomerFacade,
          useFactory: () => customerFacade,
        },
      ],
    });
  });

  it('should be created', () => {
    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should set grid edited', () => {
    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();

    service.setGridEdited(true);
    expect(quantityTakeoffManagerFacadeStub.setGridEdited).toHaveBeenCalledWith(true);
  });

  it('should set grid edited based on quantity Takeoff Manager Facade', () => {
    quantityTakeoffManagerFacadeStub.isGridEdited$ = of(true);

    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();

    let result;
    service.isGridEdited$.subscribe((groupKey) => (result = groupKey));

    expect(result).toBeTruthy();
  });
});
