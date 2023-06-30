import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { QuantityTakeoffDataAccessStateService } from './quantity-takeoff-data-access-state.service';

describe('QuantityTakeoffDataAccessStateService', () => {
  const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
    token$: EMPTY,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffDataAccessStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
      ],
    })
  );

  it('should set accessToken$ with the token$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('token');

    const service: QuantityTakeoffDataAccessStateService = TestBed.inject(QuantityTakeoffDataAccessStateService);
    let result = '';
    service.accessToken$.subscribe((accessToken) => (result = accessToken));

    expect(result).toEqual('token');
  });
  
  it('should return selectedEstimateId$ with mock value', () => {
    const service: QuantityTakeoffDataAccessStateService = TestBed.inject(QuantityTakeoffDataAccessStateService);
    let result = '';
    service.selectedEstimateId$.subscribe((id) => (result = id));

    expect(result).toEqual('094c1af3-93f6-4f3b-9b00-e88e7e0f111a');
  });

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of('userId');

    const service: QuantityTakeoffDataAccessStateService = TestBed.inject(QuantityTakeoffDataAccessStateService);
    let result = '';
    service.userId$.subscribe((userId) => (result = userId));

    expect(result).toEqual('userId');
  });
});
