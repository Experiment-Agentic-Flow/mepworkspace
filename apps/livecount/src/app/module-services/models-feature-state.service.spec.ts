import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ModelsFeatureStateService } from './models-feature-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('ModelsFeatureStateService', () => {
  const customerFacadeStub = <any>{
    customer$: of({ id: 'accountId' }),
  };
  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of('estimate-id'),
  };

  const projectsFacadeStub = <any>{
    selectedProjectId$: of('project-id'),
  };

  const mepAuthenticateFacadeStub = <any>{
    userId$: of('user-id')
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ModelsFeatureStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub}
      ],
    });
  });
  it('should be created', () => {
    const subject = TestBed.inject(ModelsFeatureStateService);
    expect(subject).toBeTruthy();
  });
  describe('customerId$', () => {
    ['org-id-1', 'org-id-2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
        customerFacadeStub.customer$ = of(<any>{ accountId: value });
        const subject = TestBed.inject(ModelsFeatureStateService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );

    it('should not provide value if customer is undefined', () => {
      const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
      customerFacadeStub.customer$ = of(undefined);
      const subject = TestBed.inject(ModelsFeatureStateService);
      subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(undefined));
    });
  });
});
