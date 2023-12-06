import { TakeoffEstimateAssembliesDataAccessStateService } from './takeoff-estimate-assemblies-data-access-state.service';
import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';


describe('TakeoffEstimateAssembliesDataAccessStateService', () => {

  const estimatesFacadeStub = MockService(HcuiEstimatesFacade, {
    selectedEstimateId$: EMPTY
  });

  const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
    token$: EMPTY,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        TakeoffEstimateAssembliesDataAccessStateService,
        {
          provide: HcuiEstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub
        }
      ],
    })
  );

  it('should set selectedEstimateId$ with the selectedEstimateId$ from HcuiEstimatesFacade', () => {
    const hcuiEstimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    hcuiEstimatesFacade.selectedEstimateId$ = of('1');

    const service: TakeoffEstimateAssembliesDataAccessStateService = TestBed.inject(TakeoffEstimateAssembliesDataAccessStateService);
    let result = "0";
    service.selectedEstimateId$.subscribe(selectedEstimateId => result = selectedEstimateId);

    expect(result).toEqual("1");
  });

  it('should set accessToken$ with then token$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('token');

    const service: TakeoffEstimateAssembliesDataAccessStateService = TestBed.inject(TakeoffEstimateAssembliesDataAccessStateService);
    let result = "";
    service.accessToken$.subscribe(accessToken => result = accessToken);

    expect(result).toEqual('token');
  });
});
