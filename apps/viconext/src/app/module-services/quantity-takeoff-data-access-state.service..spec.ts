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

  it('should set accessToken$ with then token$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('token');

    const service: QuantityTakeoffDataAccessStateService = TestBed.inject(QuantityTakeoffDataAccessStateService);
    let result = '';
    service.accessToken$.subscribe((accessToken) => (result = accessToken));

    expect(result).toEqual('token');
  });
});
