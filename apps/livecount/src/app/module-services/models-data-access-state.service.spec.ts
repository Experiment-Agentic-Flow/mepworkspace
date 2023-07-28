import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ModelsDataAccessStateService } from './models-data-access-state.service';

describe('ModelsDataAccessStateService', () => {
  const customerFacadeStub = <any>{
    customer$: of({ id: 'accountId' }),
  };
  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of('estimate-id'),
  };

  const projectsFacadeStub = <any>{
    selectedProjectId$: of('project-id'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ModelsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    });
  });
  it('should be created', () => {
    const subject = TestBed.inject(ModelsDataAccessStateService);
    expect(subject).toBeTruthy();
  });
  describe('customerId$', () => {
    ['org-id-1', 'org-id-2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
        customerFacadeStub.customer$ = of(<any>{ accountId: value });
        const subject = TestBed.inject(ModelsDataAccessStateService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );

    it('should not provide value if customer is undefined', () => {
      const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
      customerFacadeStub.customer$ = of(undefined);
      const subject = TestBed.inject(ModelsDataAccessStateService);
      subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(undefined));
    });
  });
});
