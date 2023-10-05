import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { LayersStateApiService } from './layers-state.service';

describe('LayersStateApiService', () => {
  let estimatesFacade: EstimatesFacade;
  let customerFacade: CustomerFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade, {
      customer$: EMPTY,
    });

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of('estimate-id'),
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      token$: of('auth-token'),
    });

    TestBed.configureTestingModule({
      providers: [
        LayersStateApiService,
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LayersStateApiService);
    expect(subject).toBeTruthy();
  });

  describe('accessToken$', () => {
    ['token1', 'token2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
        mepAuthenticateFacadeStub.token$ = of(value);
        const subject = TestBed.inject(LayersStateApiService);
        subject.accessToken$.subscribe((token) => expect(token).toEqual(value));
      })
    );
  });

  describe('customerId$', () => {
    ['org-id-1', 'org-id-2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
        customerFacadeStub.customer$ = of(<any>{ accountId: value });
        const subject = TestBed.inject(LayersStateApiService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );

    it('should not provide value if customer is undefined', () => {
      const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
      customerFacadeStub.customer$ = of(undefined);
      const subject = TestBed.inject(LayersStateApiService);
      subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(undefined));
    });
  });
});
