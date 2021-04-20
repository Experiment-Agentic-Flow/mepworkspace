import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EMPTY, of } from 'rxjs';

import { DirectCostsStateService } from './direct-costs-state.service';

describe('DirectCostStateService', () => {
  let service: DirectCostsStateService;
  const mepAuthenticateFacadeStub = <any>{
    get token$() {
      return EMPTY;
    },
  };
  const estimatesFacadeStub = <any>{
    currency$: of('USD'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
      ],
    });
    service = TestBed.inject(DirectCostsStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call getCurrencySymbol will estimatesFacade.currency$ and narrow', () => {
    const subject = TestBed.inject(DirectCostsStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(DirectCostsStateService);

    expect(subject.alive).toBeTruthy();

    subject.ngOnDestroy();

    expect(subject.alive).toBeFalsy();
  });
});
