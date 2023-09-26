import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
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
        }
      ],
    });
  });

  it('should be created', () => {
    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should set grid edited',()=>{
    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();

    service.setGridEdited(true);
    expect(quantityTakeoffManagerFacadeStub.setGridEdited).toHaveBeenCalledWith(true);
  });

  it('should set view Settings Group Key',()=>{
    let mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of("1212");

    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();
  
    let result = '';
    service.viewSettingsGroupKey$.subscribe((groupKey) => (result = groupKey));

    expect(result).toEqual('VicoNext.1212.mepGridViews');
  });

  it('should set grid edited based on quantity Takeoff Manager Facade',()=>{
    quantityTakeoffManagerFacadeStub.isGridEdited$ = of(true);

    const service: MepGridViewsFeatureStateService = TestBed.inject(MepGridViewsFeatureStateService);
    expect(service).toBeTruthy();
  
    let result;
    service.isGridEdited$.subscribe((groupKey) => (result = groupKey));

    expect(result).toBeTruthy();
  });
});
