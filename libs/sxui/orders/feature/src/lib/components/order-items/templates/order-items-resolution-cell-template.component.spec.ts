import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ResolutionEnum, OrderLineResponse, Paginated, OrderStatusEnum, OrderResponse } from '@hcworkspace/sxui/orders/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTemplateModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { OrderItemsResolutionCellTemplateComponent } from './order-items-resolution-cell-template.component';

describe('OrderItemsResolutionCellTemplateComponent', () => {
  let component: OrderItemsResolutionCellTemplateComponent;
  let fixture: ComponentFixture<OrderItemsResolutionCellTemplateComponent>;

  const mockOrderLine1 = {
    bomLineId: 'bom-line-id-1',
    catalogNumber: 'catalog-number-1',
    componentId: 'component-id-1',
    componentName: 'component-name-1',
    id: 'id-1',
    manufacturerName: 'manufacturer-name-1',
    orderId: 'order-id-1',
    size: 'size-1',
    totalCost: 100,
    requestPricing: {
      currency: 'USD',
      unitPrice: 10,
      uomQuantity: 1,
      quantity: 10
    }
  } as OrderLineResponse;

  const mockOrderLine2 = {
    bomLineId: 'bom-line-id-2',
    catalogNumber: 'catalog-number-2',
    componentId: 'component-id-2',
    componentName: 'component-name-2',
    id: 'id-2',
    manufacturerName: 'manufacturer-name-2',
    orderId: 'order-id-2',
    size: 'size-2',
    totalCost: 100,
    requestPricing: {
      currency: 'USD',
      unitPrice: 10,
      uomQuantity: 1,
      quantity: 10
    }
  } as OrderLineResponse;

  const mockResponse = {
    items: [mockOrderLine1, mockOrderLine2],
    itemCount: 2,
    totalPages: 2,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 1
  } as Paginated<OrderLineResponse>

  const mockOrder = {
    accountNumber: 'account-no-1',
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-1',
    number: 'purchase-order-no-1',
    requiredByDate: new Date(),
    status: { value: OrderStatusEnum.Draft },
    supplierName: 'supplier-name-1',
    totalCost: 1000,
    totalQuantity: 10,
  } as OrderResponse;

  beforeEach(async () => {
    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      orderLines$: EMPTY,
    });

    const orderServiceStub = MockService(OrderService, {
      getOrderLinesByOrderId: () => EMPTY
    });

    await TestBed.configureTestingModule({
      imports: [MockModule(DxTemplateModule), TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [OrderItemsResolutionCellTemplateComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: OrderService, useFactory: () => orderServiceStub }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isResolutionOptionsVisible', () => {
    [
      { cell: { data: { requestPricing: { quantity: 10 }, responsePricing:{ quantity: 0, unitPrice: 0, uomQuantity: 0 }, totalCost: 10, supplierPrice: 10 } }, expect: false },
      { cell: { data: { requestPricing: { quantity: 10 }, responsePricing:{ quantity: 0,unitPrice: 0, uomQuantity: 0 }, totalCost: 10, supplierPrice: 100 } }, expect: false },
      { cell: { data: { requestPricing: { quantity: 10 }, responsePricing:{ quantity: 10, unitPrice: 1, uomQuantity: 1 }, totalCost: 10, supplierPrice: 10 } }, expect: false },
      { cell: { data: { requestPricing: { quantity: 10 }, responsePricing:{ quantity: 5, unitPrice: 1, uomQuantity: 1 }, totalCost: 10, supplierPrice: 10 } }, expect: true },
      { cell: { data: { requestPricing: { quantity: 10 }, responsePricing:{ quantity: 10, unitPrice: 5, uomQuantity: 1 }, totalCost: 10, supplierPrice: 100 } }, expect: true },
      { cell: { data: { requestPricing: { quantity: 10 }, responsePricing:{ quantity: 5, unitPrice: 1, uomQuantity: 1 }, totalCost: 10, supplierPrice: 100 } }, expect: true },
    ].forEach((testData) => {
      it('should return visibility of resolution cell', () => {
        const result = component.isResolutionOptionsVisible(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });

  describe('isResolutionAccepted', () => {
    [
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Accepted
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: true,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Declined
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: false,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: false,
      }
    ].forEach((testData) => {
      it('should verify if an order line has the resolution accepted', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(testData.orderLines);

        const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.isResolutionAccepted(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });

  describe('isResolutionDeclined', () => {
    [
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Declined
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: true,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Accepted
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: false,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Declined
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: true,
      }
    ].forEach((testData) => {
      it('should verify if an order line has the resolution declined', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(testData.orderLines);

        const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.isResolutionDeclined(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });

  describe('GetOrderLines', () => {
    it('should get order line from server', () => {
      const ordersFcade = TestBed.inject(OrdersFacade);
      const orderService = TestBed.inject(OrderService);

      spyOn(orderService, 'getOrderLinesByOrderId').and.returnValue(of(mockResponse));
      ordersFcade.orderLines$ = of(mockResponse);
      ordersFcade.order$ = of(mockOrder);

      fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.orderLines.length).toEqual(4);
    });
  });

  describe('OnClickEvent', () => {
    it('should set the resolution of item to accepted when isAccepted is true', () => {
      const ordersFcade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
      const component = fixture.componentInstance;

      spyOn(ordersFcade, 'setOrderLineResolution');
      fixture.detectChanges();

      component.onClickEvent('id-1', true);

      expect(ordersFcade.setOrderLineResolution).toHaveBeenCalledWith('id-1', ResolutionEnum.Accepted);
    });

    it('should set the resolution of item to declined when isAccepted is false', () => {
      const ordersFcade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
      const component = fixture.componentInstance;

      spyOn(ordersFcade, 'setOrderLineResolution');
      fixture.detectChanges();

      component.onClickEvent('id-1', false);

      expect(ordersFcade.setOrderLineResolution).toHaveBeenCalledWith('id-1', ResolutionEnum.Declined);
    });
  });
  
  describe('getSupplierPrice', () => {
    [
      { unitPrice: 1, quantity: 20, uomQuantity: 10, expectedResult: 2 },
      { unitPrice: 100, quantity: 3, uomQuantity: 10, expectedResult: 30 },
      { unitPrice: 15, quantity: 2, uomQuantity: 5, expectedResult: 6 },
    ].forEach((testData) => {
      it('should calcuated the supplier price', () => {
        const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        let expected = component.getSupplierPrice(testData.unitPrice, testData.quantity, testData.uomQuantity);

        expect(expected).toEqual(testData.expectedResult);
      });
    });

    [
      { uomQuantity: 0 },
      { uomQuantity: -1 },
      ].forEach((testData) => {
      it('should not calcuated the supplier price when uomQuantity is less then 0', () => {
        const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        let expected = component.getSupplierPrice(0, 0, testData.uomQuantity);

        expect(expected).toEqual(0);
      });
    });
  })
});
