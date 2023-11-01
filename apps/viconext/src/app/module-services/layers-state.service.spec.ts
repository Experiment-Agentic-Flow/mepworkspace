import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LayersStateApiService } from './layers-state.service';

describe('LayersStateApiService', () => {
  const customerFacadeStub = <any>{
    customer$: of({ id: 'accountId' }),
  };
  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of('estimate-id'),
  };
  const mepAuthenticateFacadeStub = <any>{
    token$: of('auth-token'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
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
});
