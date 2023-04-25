import { TakeoffCustomItemsStateService } from './takeoff-custom-items-state.service';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

describe('TakeoffCustomItemsStateService', () => {
  const estimatesFacadeStub = <any>{
    get selectedEstimateRegion$() {
      return EMPTY;
    },
    get currency$() {
      return EMPTY;
    },
    get selectedEstimate$() {
      return EMPTY;
    },
  };

  const mepAuthenticateFacadeStub = <any>{
    get userId$() {
      return EMPTY;
    },
    get userName$() {
      return EMPTY;
    },
  };

  const contentViewTypeServiceStub = <any>{};

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        TakeoffCustomItemsStateService,

        {
          provide: HcuiEstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: ContentViewTypeService,
          useFactory: () => contentViewTypeServiceStub,
        },
      ],
    })
  );

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const expected = 'user-id-1';
    spyOnProperty(mepAuthenticateFacade, 'userId$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.userId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set currencySymbol$ with the currency from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const expected: Currency = Currency.USD;
    spyOnProperty(estimatesFacade, 'currency$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.alive = true;
    const result = [];
    service.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });


  it('ngOnDestroy: should set alive to false ', () => {
    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });

});
