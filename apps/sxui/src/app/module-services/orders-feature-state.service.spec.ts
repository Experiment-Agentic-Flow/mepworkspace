import { OrdersFeatureStateService } from './orders-feature-state.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles/es6';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';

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

    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      approvedDistributors$: EMPTY,
      loadMyDistributors: () => {}
    });

    const sxuiProjectsFacade = MockService(SxuiProjectsFacade, {
      loadErpRegistrations: () => {}
    });

    TestBed.configureTestingModule({
      providers: [
        OrdersFeatureStateService,
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacade }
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

  describe('isDigitalOrdersEnabled$', () => {
    [true, false].forEach((value) => {
      it(`should provide value (${value}) base on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { SX_DEV_Digital_Orders: value } });

        const subject = TestBed.inject(OrdersFeatureStateService);
        expect(subject.isDigitalOrdersEnabled$).toBeObservable(hot('a', { a: value }));
      });
    });
  });

  describe('selectProject', () => {
    it('should load order summaries by projectId', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOn(projectsFacade, 'selectProject');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.selectProject('1');

      expect(projectsFacade.selectProject).toHaveBeenCalled();
    });
  });

  describe('getProject', () => {
    it('should get project by projectId', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOn(projectsFacade, 'getProject');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.getProject('1234');

       expect(projectsFacade.getProject).toHaveBeenCalled();
    })
  });

  describe('approvedDistributors$', () => {
    it('should provide the approvedDistributors$', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const distributors = [
        {
          distributorId: '1',
          name: 'distributor-1',
          relationshipId: '1'
        },
        {
          distributorId: '2',
          name: 'distributor-2',
          relationshipId: '2'
        }
      ] as MyDistributor[]

      distributorManagementFacade.approvedDistributors$ = of(distributors);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.approvedDistributors$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(distributors);
    });

    it('should provide undefined approvedDistributors$ when is undefined', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacade.approvedDistributors$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.approvedDistributors$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });

  describe('loadMyDistributors', () => {
    it('should get my distributors', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadMyDistributors');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.loadMyDistributors();

       expect(distributorManagementFacade.loadMyDistributors).toHaveBeenCalled();
    })
  });

  describe('loadErpRegistrations', () => {
    it('should get erp registrations by distributorId and queryType', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(sxuiProjectsFacade, 'loadErpRegistrations');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.loadErpRegistrations('1234', 'queryType');

       expect(sxuiProjectsFacade.loadErpRegistrations).toHaveBeenCalled();
    })
  });

  describe('updateBomLines', () => {
    it('should update bom lines', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(sxuiProjectsFacade, 'updateBomLines');

      const subject = TestBed.inject(OrdersFeatureStateService);
      const operations =  [{op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[];
      subject.updateBomLines('bom-id', operations);

       expect(sxuiProjectsFacade.updateBomLines).toHaveBeenCalled();
    })
  });
});
