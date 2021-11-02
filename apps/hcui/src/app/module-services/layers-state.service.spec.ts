import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { of } from 'rxjs';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { LayersStateApiService } from './layers-state.service';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

describe('LayersStateApiService', () => {
  const customerFacadeStub = <any>{
    customer$: of({ accountId: 'accountId' })
  }
  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of('estimate-id')
  }
  const mepAuthenticateFacadeStub = <any>{
    token$: of('auth-token')
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LayersStateApiService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },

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
        const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade) as MepAuthenticateFacade;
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
        customerFacadeStub.customer$ = of(<any>{ accountId: value })
        const subject = TestBed.inject(LayersStateApiService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );
  });

});
