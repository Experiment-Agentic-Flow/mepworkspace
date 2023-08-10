import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { QuantityTakeoffDataAccessStateService } from './quantity-takeoff-data-access-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('QuantityTakeoffDataAccessStateService', () => {
  const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
    token$: EMPTY,
  });

  const estimatesFacadeStub = MockService(EstimatesFacade, {
    selectedEstimateId$: EMPTY,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffDataAccessStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub,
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

  it('should set selectedEstimateId$ with the selectedEstimateId$ from EstimatesFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('e-1');

    const service: QuantityTakeoffDataAccessStateService = TestBed.inject(QuantityTakeoffDataAccessStateService);
    let result = '';
    service.selectedEstimateId$.subscribe((id) => (result = id));

    expect(result).toEqual('e-1');
  });
});
