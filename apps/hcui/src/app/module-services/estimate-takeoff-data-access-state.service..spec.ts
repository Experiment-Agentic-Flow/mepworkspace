import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimateTakeoffDataAccessStateService } from './estimate-takeoff-data-access-state.service';

describe('EstimateTakeoffDataAccessStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevPriceLabourUnit$: EMPTY,
  });

  const estimatesFacadeStub = MockService(HcuiEstimatesFacade, {
    selectedEstimateId$: EMPTY
  });

  const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
    token$: EMPTY,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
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

  it('should set isPriceLaborSplitEnabled$ with the featureDevPriceLabourUnit$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevPriceLabourUnit$ = of(true);

    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    let result = false;
    service.isPriceLaborSplitEnabled$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  it('should set selectedEstimateId$ with the selectedEstimateId$ from HcuiEstimatesFacade', () => {
    const hcuiEstimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    hcuiEstimatesFacade.selectedEstimateId$ = of('1');

    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    let result = "0";
    service.selectedEstimateId$.subscribe(selectedEstimateId => result = selectedEstimateId);

    expect(result).toEqual("1");
  });

  it('should set accessToken$ with then token$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('token');

    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    let result = "";
    service.accessToken$.subscribe(accessToken => result = accessToken);

    expect(result).toEqual('token');
  });
});
