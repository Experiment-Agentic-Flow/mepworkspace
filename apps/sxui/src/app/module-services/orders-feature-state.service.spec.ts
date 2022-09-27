import { OrdersFeatureStateService } from './orders-feature-state.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';

describe('Service: OrdersFeatureStateService', () => {
  beforeEach(() => {
    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
      selectedProject$: EMPTY,
    });

    const customerFacadeStub = MockService(CustomerFacade, {
      selectedCustomer$: EMPTY,
    });

    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });

    const licenseFacadeStub = <any>{
      featureFlagData$: of({ SX_DEV_SendERP: true }),
    };

    TestBed.configureTestingModule({
      providers: [
        OrdersFeatureStateService,
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(OrdersFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedProject$', () => {
    it('should provide the selectedProject$', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const project = <ProjectResponse>{ id: '1', name: 'project-test' };

      projectsFacadeStub.selectedProject$ = of(project);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.selectedProject$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(project);
    });

    it('should provide undefined selectedProject$ when selectedProject is undefined', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProject$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.selectedProject$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });

  it('should provide the customer name', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

    const emits = [];
    const subject = TestBed.inject(OrdersFeatureStateService);
    subject.selectedCustomer$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accountName: 'Account Name' });
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(OrdersFeatureStateService);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });

  describe('isSendToERPEnabled$', () => {
    it('should provide true when SX_DEV_SendERP is true', () => {
      const ordersFeatureStateService = TestBed.inject(OrdersFeatureStateService);
      const licenseFacadeStub = TestBed.inject(LicenseFacade);
      licenseFacadeStub.featureFlagData$ = of(<any>{ SX_DEV_SendERP: true });
      ordersFeatureStateService.isSendToERPEnabled$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });
});
