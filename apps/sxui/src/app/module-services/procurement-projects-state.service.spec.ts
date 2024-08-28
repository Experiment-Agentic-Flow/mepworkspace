import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import {
  CreateOrdersRequest,
  ErpSync,
  OrderStatusEnum,
  OrderSummaryResponse,
  PhaseTypeEnum,
  ProcurementPage,
  ProjectInfo,
} from '@hcworkspace/sxui/orders/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ProcurementProjectsStateService } from './procurement-projects-state.service';
import { PricingStatusService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('Service: ProjectsSharedStateService', () => {
  const mockOrderSummary1 = {
    id: 'id-1',
    number: 'number-1',
    supplier: 'supplier-1',
    projectId: 'projectId-1',
    projectName: 'projectName-1',
    bomId: 'bomId-1',
    bomName: 'bomName-1',
    requiredByDate: new Date(),
    lastModifiedDate: new Date(),
    totalCost: 1,
    totalQuantity: 1,
    status: { value: OrderStatusEnum.Draft },
  } as OrderSummaryResponse;

  const mockOrderSummary2 = {
    id: 'id-2',
    number: 'number-2',
    supplier: 'supplier-2',
    projectId: 'projectId-2',
    projectName: 'projectName-2',
    bomId: 'bomId-2',
    bomName: 'bomName-2',
    requiredByDate: new Date(),
    lastModifiedDate: new Date(),
    totalCost: 2,
    totalQuantity: 2,
    status: { value: OrderStatusEnum.Draft },
  } as OrderSummaryResponse;

  const mockOrderSummaries = {
    items: [mockOrderSummary1, mockOrderSummary2],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 2,
  } as ProcurementPage<OrderSummaryResponse>;

  const mockProjectInfo = {
    id: 'id-test',
    name: 'name-test',
  } as ProjectInfo;

  const mockAddress = {
    address: {
      address1: 'address1',
      address2: 'address-line-2',
      city: 'city',
      country: 'country',
      stateProvince: 'state',
      postalCode: 'postal-code',
    },
  } as AddressResponse;

  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      license$: of({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      }),
      featureFlagData$: of({ SX_DEV_SendERP: true }),
    };

    const featureFlagsApi = <any>{
      featureFlagData$: of({ SX_DEV_SendERP: true }),
    };
    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      loadRelationships() {},
      relationships$: EMPTY,
    });
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      publishPricingItems: () => {},
    });
    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });
    const ordersFacadeStub = MockService(OrdersFacade, {
      isCreateOrdersSuccess$: EMPTY,
      isCreateOrdersFailure$: EMPTY,
      orderSummaries$: EMPTY,
      createOrders: () => {},
      loadOrdersByOrderIds: () => {},
      refreshOrderSummaries: () => {},
    });
    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
      address$: EMPTY,
    });

    const pricingStatusServiceStub = MockService(PricingStatusService, {
      createHubConnection: () => {},
      stopExistingHubConnection: () => {},
    });

    TestBed.configureTestingModule({
      providers: [
        ProcurementProjectsStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: PricingStatusService, useFactory: () => pricingStatusServiceStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProcurementProjectsStateService);
    expect(subject).toBeTruthy();
  });

  describe('licenseId$', () => {
    it('should provide the license', () => {
      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });
  });

  describe('userId$', () => {
    it('should provide the userId$', () => {
      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('111');
    });

    it('should provide undefined userId$ when license is undefined', () => {
      const lFacadeStub = TestBed.inject(LicenseFacade);
      lFacadeStub.license$ = of(null);

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeUndefined();
    });
  });

  describe('loadRelationships', () => {
    it('should load my distributors', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadRelationships');

      const subject = TestBed.inject(ProcurementProjectsStateService);
      subject.loadRelationships(1, 10, RelationshipStatus.Approved);

      expect(distributorManagementFacade.loadRelationships).toHaveBeenCalled();
    });
  });

  describe('relationships$', () => {
    it('should provide the relationships$', () => {
      const distributorManagementFacadeStub = TestBed.inject(DistributorManagementFacade);
      const relationships = {
        items: [
          {
            distributorId: '1',
            distributorName: 'Distributor one',
            status: 'ContractorRequested',
          },
        ],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 1,
      } as any;

      distributorManagementFacadeStub.relationships$ = of(relationships);

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.relationships$.subscribe((result) => emits.push(result.items));
      expect(emits[0].length).toEqual(1);
    });

    it('should provide undefined relationships$ when relationships is undefined', () => {
      const distributorManagementFacadeStub = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacadeStub.relationships$ = of(null);

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.relationships$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });

  it('should publish items for getting distributor pricing', () => {
    const pricingItems = [<PricingItem>{ identifier: '1' }, <PricingItem>{ identifier: '2' }];
    const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
    spyOn(distributorPricingFacade, 'publishPricingItems');

    const subject = TestBed.inject(ProcurementProjectsStateService);
    subject.publishItemsForDistributorPricing('mep', 'mob-id-1', pricingItems);

    expect(distributorPricingFacade.publishPricingItems).toHaveBeenCalledWith('mep', 'mob-id-1', pricingItems);
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(ProcurementProjectsStateService);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });

  describe('isSendToERPEnabled$', () => {
    it('should provide true when SX_DEV_SendERP is true', () => {
      const procurementProjectsStateService = TestBed.inject(ProcurementProjectsStateService);
      const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.featureFlagData$ = of(<any>{ SX_DEV_SendERP: true });
      procurementProjectsStateService.isSendToERPEnabled$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });

  describe('orders', () => {
    it('should return success status if create orders succeed', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.isCreateOrdersSuccess$ = of(<any>{});

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.isCreateOrdersSuccess$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual({});
    });

    it('should return failure status if create orders failed', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.isCreateOrdersFailure$ = of(<any>{});

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.isCreateOrdersFailure$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual({});
    });

    it('should create orders for selected items', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'createOrders');

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const request: CreateOrdersRequest = {
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: new ErpSync(),
        phaseType: PhaseTypeEnum.Order,
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            componentName: 'component-name-1',
            manufacturerName: 'manufacturerName-1',
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            isDigital: false,
            costCode: 'cost-code-1',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 10,
              totalPrice: 10,
            },
            catalog: 'catalog-test',
            isAlternate: false,
            originalItem: undefined,
          },
        ],
      };
      subject.createOrders(request);

      expect(ordersFacade.createOrders).toHaveBeenCalledWith(request);
    });
  });

  describe('isDigitalOrdersEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { SX_DEV_Digital_Orders: value } });
        const subject = TestBed.inject(ProcurementProjectsStateService);
        expect(subject.isDigitalOrdersEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('orderSummareis$', () => {
    it('should provide the orderSummaries$', () => {
      const ordersFacadeStub = TestBed.inject(OrdersFacade);
      ordersFacadeStub.orderSummaries$ = of(mockOrderSummaries);

      const emits = [];
      const subject = TestBed.inject(ProcurementProjectsStateService);

      subject.orderSummaries$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(mockOrderSummaries);
    });

    it('should provide undefined orderSummaries$ when orderSummaries is undefined', () => {
      const ordersFacadeStub = TestBed.inject(OrdersFacade);
      ordersFacadeStub.orderSummaries$ = of(undefined);

      const emits = [];
      const subject = TestBed.inject(ProcurementProjectsStateService);

      subject.orderSummaries$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('loadOrderSummaries', () => {
    it('should load order summaries by projectId', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);

      spyOn(ordersFacade, 'refreshOrderSummaries');
      spyOn(ordersFacade, 'loadOrderSummaries');

      const subject = TestBed.inject(ProcurementProjectsStateService);
      subject.loadOrderSummaries('1', 1, 2);

      expect(ordersFacade.refreshOrderSummaries).toHaveBeenCalled();
      expect(ordersFacade.loadOrderSummaries).toHaveBeenCalled();
    });
  });

  describe('deleteRelationship', () => {
    it('should delete the relationship', () => {
      const distributorFacade = TestBed.inject(DistributorManagementFacade);

      spyOn(distributorFacade, 'deleteRelationship');

      const subject = TestBed.inject(ProcurementProjectsStateService);
      subject.deleteRelationship('1');

      expect(distributorFacade.deleteRelationship).toHaveBeenCalled();
    });
  });

  describe('isCreateBomEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { SX_DEV_CreateBOM: value } });
        const subject = TestBed.inject(ProcurementProjectsStateService);
        expect(subject.isCreateBomEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('projectInfo$', () => {
    it('should provide the projectInfo$', () => {
      const ordersFacadeStub = TestBed.inject(OrdersFacade);
      ordersFacadeStub.projectInfo$ = of(mockProjectInfo);

      const emits = [];
      const subject = TestBed.inject(ProcurementProjectsStateService);

      subject.projectInfo$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(mockProjectInfo);
    });

    it('should provide undefined projectInfo$ when projectInfo is undefined', () => {
      const ordersFacadeStub = TestBed.inject(OrdersFacade);
      ordersFacadeStub.projectInfo$ = of(undefined);

      const emits = [];
      const subject = TestBed.inject(ProcurementProjectsStateService);

      subject.projectInfo$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('address$', () => {
    it('should provide the address$', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.address$ = of(mockAddress);

      const emits = [];
      const subject = TestBed.inject(ProcurementProjectsStateService);

      subject.address$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(mockAddress);
    });

    it('should provide undefined orderSummaries$ when orderSummaries is undefined', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.address$ = of(undefined);

      const emits = [];
      const subject = TestBed.inject(ProcurementProjectsStateService);

      subject.address$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('loadAddress', () => {
    it('should load the address by uuid', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOn(projectsFacade, 'loadAddress');

      const subject = TestBed.inject(ProcurementProjectsStateService);
      subject.loadAddress('1');

      expect(projectsFacade.loadAddress).toHaveBeenCalled();
    });
  });

  describe('createHubConnection', () => {
    it('should call createHubConnection on pricingService with correct parameters', () => {
      const service = TestBed.inject(ProcurementProjectsStateService);
      const pricingService = TestBed.inject(PricingStatusService);
      const pricingRequestId = '1';
      const isDialogVisible = true;

      spyOn(pricingService, 'createHubConnection');

      service.createHubConnection(pricingRequestId, isDialogVisible);

      expect(pricingService.createHubConnection).toHaveBeenCalledWith(pricingRequestId, isDialogVisible);
    });
  });

  describe('stopExistingHubConnection', () => {
    it('should call stopExistingHubConnection on pricingService', () => {
      const service = TestBed.inject(ProcurementProjectsStateService);
      const pricingService = TestBed.inject(PricingStatusService);

      spyOn(pricingService, 'stopExistingHubConnection');

      service.stopExistingHubConnection();

      expect(pricingService.stopExistingHubConnection).toHaveBeenCalled();
    });
  });
});
