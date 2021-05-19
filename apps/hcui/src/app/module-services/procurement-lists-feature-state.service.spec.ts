import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ProcurementListsFeatureStateService } from './procurement-lists-feature-state.service';
import { TestBed } from '@angular/core/testing';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EMPTY, of } from 'rxjs';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';

describe('ProcurementListsFeatureStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    get token$() {
      return EMPTY;
    },
  };
  const contentViewTypeServiceStub = <any>{
    get viewType$() {
      return EMPTY;
    },
  };

  const purchaseOrders: PurchaseOrder[] = [
    {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    },
  ];

  const purchaseOrdersFacadeStub = <any>{
    get purchaseOrders$() {
      return of(purchaseOrders);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProcurementListsFeatureStateService,
        {
          provide: ContentViewTypeService,
          useFactory: () => contentViewTypeServiceStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: PurchaseOrdersFacade,
          useFactory: () => purchaseOrdersFacadeStub,
        },
      ],
    });
  });

  it('should set the accessToken$ with the token from mepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const expectedAccessToken = 'accessToken';
    spyOnProperty(mepAuthenticateFacade, 'token$').and.returnValue(of(expectedAccessToken));

    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.accessToken$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAccessToken);
  });

  it('should set the selectedEsitmateId$ with the hardcoded desired value', () => {
    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.selectedEstimateId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('7f107675-5ecc-400f-ade6-0628895c0939');
  });

  it('should set the content view type with the one returned by contentViewTypeService', () => {
    const contentViewTypeService: ContentViewTypeService = TestBed.inject(ContentViewTypeService);
    const expectedViewType = 'viewType';
    spyOnProperty(contentViewTypeService, 'viewType$').and.returnValue(of(expectedViewType));

    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.contentViewType$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedViewType);
  });

  it('should set currencySymbol$ with an observable of GBP symbol', () => {
    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('£');
  });

  it('should set alive to false on ngOnDestroy', () => {
    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });

  it('should set the purchaseOrders$ with the purchaseOrders from purchaseOrdersFacade', () => {
    const purchaseOrderFacade: PurchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
    const expectedPurchaseOrders = purchaseOrders;
    spyOnProperty(purchaseOrderFacade, 'purchaseOrders$').and.returnValue(of(expectedPurchaseOrders));

    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    let result: PurchaseOrder[] = [];
    service.purchaseOrders$.subscribe((res) => (result = res));

    expect(result).toEqual(expectedPurchaseOrders);
  });
});
