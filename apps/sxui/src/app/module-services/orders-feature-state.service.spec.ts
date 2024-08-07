import { OrdersFeatureStateService } from './orders-feature-state.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles/es6';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import {
  ContentProcurementSignalrReceiverService,
  SxuiProjectsFacade,
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('Service: OrdersFeatureStateService', () => {
  beforeEach(() => {
    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
      selectedProject$: EMPTY,
    });

    const customerFacadeStub = MockService(CustomerFacade, {
      customer$: EMPTY,
    });

    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });

    const featureFlagsApiStub = <any>{
      featureFlagData$: of({ SX_DEV_SendERP: true }),
    };

    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      relationships$: EMPTY,
      contacts$: EMPTY,
      loadRelationships: () => {},
      loadContacts: () => {},
    });

    const signalRStub = MockService(ContentProcurementSignalrReceiverService, {
      deleteOrderCompleted$: EMPTY,
      createHubConnection: () => {},
      stopExistingHubConnection: () => {},
    });

    const sxuiProjectsFacade = MockService(SxuiProjectsFacade, {
      loadErpRegistrations: () => {},
    });

    TestBed.configureTestingModule({
      providers: [
        OrdersFeatureStateService,
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacade },
        { provide: ContentProcurementSignalrReceiverService, useFactory: () => signalRStub },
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
    customerFacade.customer$ = of(<any>{ accountName: 'Account Name' });

    const emits = [];
    const subject = TestBed.inject(OrdersFeatureStateService);
    subject.customer$.subscribe((e) => emits.push(e));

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
      const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.featureFlagData$ = of(<any>{ SX_DEV_SendERP: true });
      ordersFeatureStateService.isSendToERPEnabled$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });

  describe('isDigitalOrdersEnabled$', () => {
    [true, false].forEach((value) => {
      it(`should provide value (${value}) base on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { SX_DEV_Digital_Orders: value } });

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
    });
  });

  describe('relationships$', () => {
    it('should provide the relationships$', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const relationships = {
        items: [
          {
            id: '1',
            distributor: {
              id: 'distributor-1',
              name: 'distributor-1',
              relationshipId: '1',
            },
          },
          {
            id: '2',
            distributor: {
              id: 'distributor-2',
              name: 'distributor-2',
              relationshipId: '2',
            },
          },
        ],
      } as any;

      distributorManagementFacade.relationships$ = of(relationships);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.relationships$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(relationships);
    });

    it('should provide undefined relationships$ when is undefined', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacade.relationships$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.relationships$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });

  describe('contacts$', () => {
    it('should provide the contacts$', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const contacts = {
        items: [
          {
            id: '1',
            relationshipId: 'relationshipId',
            email: 'test@gmail.com',
          },
        ],
      } as any;

      distributorManagementFacade.contacts$ = of(contacts);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.contacts$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(contacts);
    });

    it('should provide undefined contacts$ when is undefined', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacade.contacts$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersFeatureStateService);

      subject.contacts$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });

  describe('loadRelationships', () => {
    it('should get relationships', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadRelationships');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.loadRelationships(1, 25, RelationshipStatus.Approved);

      expect(distributorManagementFacade.loadRelationships).toHaveBeenCalled();
    });
  });

  describe('loadContacts', () => {
    it('should get contacts', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadContacts');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.loadContacts(1, 25, 'distributor-id');

      expect(distributorManagementFacade.loadContacts).toHaveBeenCalled();
    });
  });

  describe('loadErpRegistrations', () => {
    it('should get erp registrations by distributorId and queryType', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(sxuiProjectsFacade, 'loadErpRegistrations');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.loadErpRegistrations('1234', 'queryType');

      expect(sxuiProjectsFacade.loadErpRegistrations).toHaveBeenCalled();
    });
  });

  describe('updateBomLine', () => {
    it('should update bom line', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(sxuiProjectsFacade, 'updateBomLine');

      const subject = TestBed.inject(OrdersFeatureStateService);
      const operations = [{ op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[];
      subject.updateBomLine('bom-id', operations);

      expect(sxuiProjectsFacade.updateBomLine).toHaveBeenCalled();
    });
  });

  describe('deleteOrderCompleted$', () => {
    [true, false].forEach((value) => {
      it(`should provide value (${value}) for deleteOrderCompleted$ selector`, () => {
        const signalR = TestBed.inject(ContentProcurementSignalrReceiverService);
        signalR.deleteOrderCompleted$ = of(value);

        const emits = [];
        const subject = TestBed.inject(OrdersFeatureStateService);

        subject.deleteOrderCompleted$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual(value);
      });
    });
  });

  describe('createHubConnection', () => {
    it('should create hub connection used by signalR', () => {
      const signalR = TestBed.inject(ContentProcurementSignalrReceiverService);
      spyOn(signalR, 'createHubConnection');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.createHubConnection('1234');

      expect(signalR.createHubConnection).toHaveBeenCalledWith('1234');
    });
  });

  describe('stopExistingHubConnection', () => {
    it('should stop existing hub connection used by signalR', () => {
      const signalR = TestBed.inject(ContentProcurementSignalrReceiverService);
      spyOn(signalR, 'stopExistingHubConnection');

      const subject = TestBed.inject(OrdersFeatureStateService);
      subject.stopExistingHubConnection('1234');

      expect(signalR.stopExistingHubConnection).toHaveBeenCalledWith('1234');
    });
  });
});
