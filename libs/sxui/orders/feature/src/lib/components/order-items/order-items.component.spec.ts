import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  addOrRemoveReadOnlyCSS,
  MEPColumnOptions,
  MEPGridComponent,
  MEPToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import {
  ErpSync,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  PhaseTypeEnum,
  Pricing,
  ProgressStatusEnum,
  ResolutionEnum,
  Paginated,
} from '@hcworkspace/sxui/orders/model';
import { DxTooltipComponent } from 'devextreme-angular';
import { StateService } from '../../application-services/state.service';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definition';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { OrderItemsComponent } from './order-items.component';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

describe('OrderItemsComponent', () => {
  let component: OrderItemsComponent;
  let fixture: ComponentFixture<OrderItemsComponent>;
  let mockAddress: CivicAddress;
  let mockErp: ErpSync;
  let mockOrder: OrderResponse;
  let mockOrderLines: Paginated<OrderLineResponse>;
  let mockOrderLine: Paginated<OrderLineResponse>;

  beforeEach(waitForAsync(() => {
    mockAddress = {
      address1: 'address-1',
      address2: 'address-2',
      stateProvince: 'state',
      city: 'city',
      postalCode: 'postalCode',
      country: 'country',
    } as CivicAddress;

    mockErp = {
      status: { value: ProgressStatusEnum.Completed },
      vendorCode: 'vendorCode',
      glCode: 'glCode',
      erpJobCode: 'erpJobCode',
      syncDateTime: new Date('2023-03-20T06:29:18.247Z'),
    } as ErpSync;

    mockOrder = {
      accountNumber: 'account-no-1',
      billing: mockAddress,
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      erpSync: mockErp,
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: true,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      projectId: 'project-id-1',
      number: 'purchase-order-no-1',
      requiredByDate: new Date(),
      delivery: mockAddress,
      status: { value: OrderStatusEnum.Ordered },
      supplierId: 'supplier-id',
      supplierName: 'supplier-name-1',
      totalCost: 1000,
      totalQuantity: 10,
      lastModified: new Date(),
    } as OrderResponse;

    mockOrderLines = {
      items: [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          catalog: 'catalog-1',
          componentName: 'componentName-1',
          id: 'id-1',
          manufacturerName: 'manufacturer-1',
          orderId: 'order-id-1',
          size: 'size-1',
          isDeleted: false,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100,
          },
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          catalog: 'catalog-1',
          componentId: 'component-id-2',
          componentName: 'compnentName-2',
          id: 'id-2',
          manufacturerName: 'manufacturer-name-2',
          orderId: 'order-id-2',
          size: 'size-2',
          isDeleted: true,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100,
          },
        },
      ],
      totalItems: 2,
      totalPages: 1,
      itemCount: 2,
    } as Paginated<OrderLineResponse>;

    mockOrderLine = {
      items: [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          catalog: 'catalog-1',
          componentId: 'component-id-1',
          componentName: 'componentName-1',
          id: 'id-1',
          manufacturerName: 'manufacturer-1',
          orderId: 'order-id-1',
          size: 'size-1',
          costCode: 'cost-code-test',
          isDeleted: false,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100,
          },
        },
      ],
      totalItems: 1,
      totalPages: 1,
      itemCount: 1,
    } as Paginated<OrderLineResponse>;

    const mockGridOptions = () => ({
      height: '500px',
      editing: {},
      columns: [{}] as any,
      dataSource: [],
    });

    const gridConfigFactoryStub = MockService(OrderItemsGridConfig, {
      getGridOptions: () => mockGridOptions(),
    });

    const stateServiceStub = MockService(StateService, {
      isSendToERPEnabled$: EMPTY,
    });

    const gridColumndefinitionsStub = MockService(OrderItemsGridColumnDefinitions, {
      id: {
        dataField: 'id',
      },
      componentName: {
        dataField: 'componentName',
      },
      totalPrice: {
        dataField: 'totalPrice',
      },
      costCode: {
        dataField: 'costCode',
      },
      quantity: {
        dataField: 'requestPricing.quantity',
      },
      supplierQuantity: {
        dataField: 'responsePricing.quantity',
      },
      supplierPrice: {
        dataField: 'supplierPrice',
      },
      size: {
        dataField: 'size',
      },
    });

    const ordersFacadeStub = MockService(OrdersFacade, {
      orderLines$: EMPTY,
      order$: EMPTY,
      isSyncOrderSuccess$: EMPTY,
      isSyncOrderFailure$: EMPTY,
      activeOrderLines$: EMPTY,
      deleteOrderLine: () => {},
      orderLineQuantityUpdated: () => {},
      syncOrder: () => {},
      saveOrder: () => {},
      orderSelected: () => {},
      setOrderLinesResolution: () => {},
    });

    const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
      isTranslationLoaded$: of(true),
    });

    const dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });

    const orderServiceStub = MockService(OrderService, {
      getOrderLinesByOrderId: () => EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [
        OrderItemsComponent,
        MockComponent(MEPGridComponent),
        MockComponent(ChipComponent),
        MockComponent(DxTooltipComponent),
      ],
      providers: [
        { provide: OrderItemsGridColumnDefinitions, useFactory: () => gridColumndefinitionsStub },
        { provide: OrderItemsGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: OrderService, useFactory: () => orderServiceStub },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 500px', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('500px');
    });

    it('should set the width to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should show the row selector', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
    });

    it('should show warning notification if order item quantity value is zero', () => {
      const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
      columnDefinition.quantity.dataField = 'requestPricing.quantity';
      columnDefinition.quantity.name = 'quantity';

      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { requestPricing: { [`${columnDefinition.quantity.name}`]: 0 } },
        column: { dataField: columnDefinition.quantity.dataField, name: columnDefinition.quantity.name },
      });

      expect(result.visible).toEqual(true);
    });

    it('should hide warning notification if order item quantity value is greater than zero', () => {
      const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
      columnDefinition.quantity.dataField = 'requestPricing.quantity';
      columnDefinition.quantity.name = 'quantity';

      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { requestPricing: { [`${columnDefinition.quantity.name}`]: 1 } },
        column: { dataField: columnDefinition.quantity.dataField, name: columnDefinition.quantity.name },
      });

      expect(result.visible).toEqual(false);
    });

    ['', null].forEach((costCodeValue) => {
      it('should show warning notification if user has right to sync order and order item costCode value is empty', () => {
        const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
        columnDefinition.costCode.dataField = 'costCode';

        const stateService = TestBed.inject(StateService);
        stateService.isSendToERPEnabled$ = of(true);

        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(mockOrderLines);

        const fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        component.syncToERPButtonEnabled = true;
        component.ngOnChanges();

        const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
          data: { [`${columnDefinition.costCode.dataField}`]: costCodeValue },
          column: { dataField: columnDefinition.costCode.dataField },
        });

        expect(result.visible).toEqual(true);
      });
    });

    it('should hide warning notification if user has right to sync order and order item costCode value is not empty', () => {
      const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
      columnDefinition.costCode.dataField = 'costCode';

      const stateService = TestBed.inject(StateService);
      stateService.isSendToERPEnabled$ = of(true);

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = of(mockOrderLines);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      component.syncToERPButtonEnabled = true;
      component.ngOnChanges();

      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.costCode.dataField}`]: '123' },
        column: { dataField: columnDefinition.costCode.dataField },
      });

      expect(result.visible).toEqual(false);
    });

    it('should hide warning notification if user doesn t have right to sync order', () => {
      const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
      columnDefinition.costCode.dataField = 'costCode';

      const stateService = TestBed.inject(StateService);
      stateService.isSendToERPEnabled$ = of(false);

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = of(mockOrderLines);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      component.syncToERPButtonEnabled = false;
      component.ngOnChanges();

      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: '',
        column: { dataField: columnDefinition.costCode.dataField },
      });

      expect(result).toEqual(undefined);
    });

    it('should show warning notification if order item supplier quantity value is zero', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { responsePricing: { quantity: 0 }, requestPricing: { quantity: 1 } },
        column: { dataField: 'responsePricing.quantity' },
      });

      expect(result.visible).toEqual(true);
    });

    it('should show warning notification if order item supplier quantity is smaller than submitted quantity', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { responsePricing: { quantity: 10 }, requestPricing: { quantity: 20 } },
        column: { dataField: 'responsePricing.quantity' },
      });

      expect(result.visible).toEqual(true);
    });

    it('should not show warning notification if order item supplier quantity is bigger than submitted quantity', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { responsePricing: { quantity: 100 }, requestPricing: { quantity: 20 } },
        column: { dataField: 'responsePricing.quantity' },
      });

      expect(result.visible).toEqual(false);
    });

    it('should hide warning notification if order item supplier quantity is positive and same as submitted quantity', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { responsePricing: { quantity: 10 }, requestPricing: { quantity: 10 } },
        column: { dataField: 'responsePricing.quantity' },
      });

      expect(result.visible).toEqual(false);
    });

    it('should show warning notification if order item supplier price is different than submitted price', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { responsePricing: { totalPrice: 1, quantity: 10 }, requestPricing: { totalPrice: 20 } },
        column: { dataField: 'responsePricing.totalPrice' },
      });

      expect(result.visible).toEqual(true);
    });

    it('should hide warning notification if order item supplier price is same as submitted price', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { responsePricing: { totalPrice: 10 }, requestPricing: { totalPrice: 10 } },
        column: { dataField: 'responsePricing.totalPrice' },
      });

      expect(result.visible).toEqual(false);
    });

    it('should assign selected order item to selectedRow$ subject when a grid row is selected', waitForAsync(() => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: ['test'] } as any);

      component.selectedRows$.subscribe((value) => expect(value).toEqual(<any>['test']));
    }));

    it('should not show loading indicator', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.isLoadPanelDisabled).toEqual(true);
    });
  });

  describe('Order items', () => {
    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.Draft } } as OrderResponse, expect: false },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Ordered } } as OrderResponse, expect: false },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse, expect: false },
      { order: { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse, expect: true },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Declined } } as OrderResponse, expect: false },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Draft } } as OrderResponse, expect: false },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Ordered } } as OrderResponse, expect: false },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse, expect: false },
      {
        order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse,
        expect: false,
      },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Declined } } as OrderResponse, expect: false },
    ].forEach((testData) => {
      it(`should set isDigitalAndChangesPending to ${testData.expect} if the order is ${testData.order.isDigital} and status is ${testData.order.status}`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);

        const fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isDigitalAndChangesPending).toEqual(testData.expect);
      });
    });
  });

  describe('Datasource', () => {
    it('should show order lines which are not deleted', () => {
      component.orderLines = mockOrderLine.items;
      component.order = mockOrder;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      fixture.componentInstance.ngOnChanges();

      expect(mepGrid.gridOptions.dataSource).toEqual(mockOrderLine.items);
    });

    it('should show order lines which are not deleted from multiple pages', () => {
      mockOrderLines.totalPages = 2;
      component.orderLines = mockOrderLines.items;
      component.order = mockOrder;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      fixture.componentInstance.ngOnChanges();

      expect(mepGrid.gridOptions.dataSource).toEqual(mockOrderLines.items);
    });
  });

  describe('Delete button', () => {
    let deleteButton: MEPToolbarItem;

    [
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Resubmitted },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.ChangesPending },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Submitted },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Declined },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Draft },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Ordered },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Resubmitted },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.ChangesPending },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Submitted },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Declined },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Draft },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: false,
          status: { value: OrderStatusEnum.Ordered },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
    ].forEach((testData) => {
      it(`should be visible the deleteItem button if the ${testData.order.phaseType} has ${testData.order.status} status and is not digital`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);

        fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        let emit: boolean;
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const deleteButton = mepGrid.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteItem');

        deleteButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        expect(emit).toBeFalsy();
      });
    });

    [
      {
        order: {
          isDigital: true,
          status: { value: OrderStatusEnum.Resubmitted },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: true,
          status: { value: OrderStatusEnum.Submitted },
          phaseType: PhaseTypeEnum.Order,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: true,
          status: { value: OrderStatusEnum.Resubmitted },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
      {
        order: {
          isDigital: true,
          status: { value: OrderStatusEnum.Submitted },
          phaseType: PhaseTypeEnum.Quote,
        } as OrderResponse,
      },
    ].forEach((testData) => {
      it(`should not be visible the deleteItem button if the ${testData.order.phaseType} has ${testData.order.status} status and is digital`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);

        fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        let emit: boolean;
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const deleteButton = mepGrid.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteItem');

        deleteButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        expect(emit).toBeTruthy();
      });
    });

    beforeEach(() => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      deleteButton = mepGrid.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteItem');
    });

    it('should be created', () => {
      expect(toolbar).toBeTruthy();
    });

    it('should be disabled if no row is selected', () => {
      component.selectedRows$.next([]);
      fixture.detectChanges();
      deleteButton.disableItem$.subscribe((value) => expect(value).toBeTruthy());
    });

    it('should be enabled if a row is selected', () => {
      component.selectedRows$.next([<OrderLineResponse>{ id: '1' }]);
      fixture.detectChanges();
      deleteButton.disableItem$.subscribe((value) => expect(value).toBeFalsy());
    });

    [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
      it('should display disabled tooltip when button is disabled', () => {
        const transloco = TestBed.inject(TranslocoService);
        spyOn(transloco, 'translate');

        deleteButton.tooltipText$.subscribe();
        component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
        component.selectedRows$.next([]);

        expect(transloco.translate).toHaveBeenCalledWith(`orders.orderItems.delete${phaseType}IconTooltip.disabled`);
      });

      it('should display enabled tooltip when button is enabled', () => {
        const transloco = TestBed.inject(TranslocoService);
        spyOn(transloco, 'translate');

        deleteButton.tooltipText$.subscribe();
        component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
        component.selectedRows$.next([<OrderLineResponse>{ id: '1' }]);

        expect(transloco.translate).toHaveBeenCalledWith(`orders.orderItems.delete${phaseType}IconTooltip.enabled`);
      });
    });

    [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
      describe('delete line item', () => {
        let ordersFacade: OrdersFacade;
        let toastService: MepToastService;
        let dialogConfirmation: Subject<boolean>;
        let dialogService: MepDialogService;
        let translocoService: TranslocoService;
        let isDeleteOrderSuccess: Subject<any>;
        let isDeleteOrderFailure: Subject<any>;
        let isDeleteOrderLineSuccess: Subject<any>;
        let isDeleteOrderLineFailure: Subject<any>;

        beforeEach(() => {
          translocoService = TestBed.inject(TranslocoService);
          spyOn(translocoService, 'translateObject')
            .withArgs(`orders.orderItems.delete${phaseType}Success` as any)
            .and.returnValue(<any>`Successfully removed the item from the ${phaseType.toLowerCase}`);

          isDeleteOrderSuccess = new Subject();
          isDeleteOrderFailure = new Subject();
          isDeleteOrderLineSuccess = new Subject();
          isDeleteOrderLineFailure = new Subject();

          toastService = TestBed.inject(MepToastService);
          spyOn(toastService, 'success');
          spyOn(toastService, 'error');

          ordersFacade = TestBed.inject(OrdersFacade);
          spyOn(ordersFacade, 'deleteOrderLine');
          spyOn(ordersFacade, 'deleteOrder');

          ordersFacade.isDeleteOrderSuccess$ = isDeleteOrderSuccess.asObservable();
          ordersFacade.isDeleteOrderFailure$ = isDeleteOrderFailure.asObservable();
          ordersFacade.isDeleteOrderLineSuccess$ = isDeleteOrderLineSuccess.asObservable();
          ordersFacade.isDeleteOrderLineFailure$ = isDeleteOrderLineFailure.asObservable();

          dialogConfirmation = new Subject<boolean>();
          dialogService = TestBed.inject(MepDialogService);
          spyOn(dialogService, 'customDialog').and.returnValue({
            afterClosed$: dialogConfirmation.asObservable(),
          });

          component.order = { ...mockOrder, phaseType: phaseType } as OrderResponse;
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
          component.orderLines = mockOrderLines.items;

          component.selectedRows$.next([<OrderLineResponse>{ id: '1' }]);
          deleteButton.itemClicked({});
        });

        it('should display a delete confirmation dialog', () => {
          const translationKey = `${component.translationBaseSelector}.delete${phaseType}Confirmation.`;
          expect(dialogService.customDialog).toHaveBeenCalledWith({
            title: translationKey + 'title',
            message: translationKey + 'message',
            primaryButtonText: translationKey + 'continue',
            secondaryButtonText: translationKey + 'cancel',
            isCloseDisabled: defaultDialogOptions.isCloseDisabled,
            dialogHeight: defaultDialogOptions.dialogHeight,
            dialogMinHeight: defaultDialogOptions.dialogMinHeight,
            dialogWidth: defaultDialogOptions.dialogWidth,
          } as MEPDialogOptions);
        });

        it('should display a delete confirmation dialog which contains a custom warning message', () => {
          component.orderLines = mockOrderLine.items;
          deleteButton.itemClicked({});
          expect(dialogService.customDialog).toHaveBeenCalledWith({
            title: `${component.translationBaseSelector}.delete${phaseType}Confirmation.title`,
            message: `${component.translationBaseSelector}.delete${phaseType}Confirmation.lastItemWarning`,
            primaryButtonText: `${component.translationBaseSelector}.delete${phaseType}Confirmation.continue`,
            secondaryButtonText: `${component.translationBaseSelector}.delete${phaseType}Confirmation.cancel`,
            isCloseDisabled: defaultDialogOptions.isCloseDisabled,
            dialogHeight: defaultDialogOptions.dialogHeight,
            dialogMinHeight: defaultDialogOptions.dialogMinHeight,
            dialogWidth: defaultDialogOptions.dialogWidth,
          } as MEPDialogOptions);
        });

        describe(`Delete confirmation when ${phaseType} has multiple line items`, () => {
          beforeEach(() => {
            dialogConfirmation.next(true);
          });

          it('should delete line item', () => {
            expect(ordersFacade.deleteOrderLine).toHaveBeenCalledWith('1');
          });

          it('should display a success toast message when line item was successfully deleted', () => {
            isDeleteOrderLineSuccess.next(true);
            expect(toastService.success).toHaveBeenCalledWith(
              `Successfully removed the item from the ${phaseType.toLowerCase}`,
              null,
              750
            );
          });

          it('should display a error toast message when line item wasn`t successfully deleted', () => {
            translocoService.translateObject = jasmine
              .createSpy('translateObject')
              .and.returnValue(<any>`The item could not be removed from the ${phaseType.toLowerCase}`);

            isDeleteOrderLineFailure.next(true);

            expect(toastService.error).toHaveBeenCalledWith(
              `The item could not be removed from the ${phaseType.toLowerCase}`
            );
          });
        });

        it(`should delete the last item of ${phaseType.toLowerCase} and ${phaseType.toLowerCase}`, () => {
          component.orderLines = mockOrderLine.items;
          deleteButton.itemClicked({});
          dialogConfirmation.next(true);

          isDeleteOrderLineSuccess.next(true);

          expect(ordersFacade.deleteOrderLine).toHaveBeenCalledWith('1');
        });

        describe('delete cancelled', () => {
          beforeEach(() => {
            dialogConfirmation.next(false);
          });

          it('should not delete the line', () => {
            expect(ordersFacade.deleteOrderLine).not.toHaveBeenCalled();
          });

          it('should not display toast message', () => {
            expect(toastService.success).not.toHaveBeenCalled();
          });
        });
      });

      describe('delete order', () => {
        let ordersFacade: OrdersFacade;
        let toastService: MepToastService;
        let translocoService: TranslocoService;
        let isDeleteOrderSuccess: Subject<any>;
        let isDeleteOrderFailure: Subject<any>;

        beforeEach(() => {
          translocoService = TestBed.inject(TranslocoService);

          isDeleteOrderSuccess = new Subject();
          isDeleteOrderFailure = new Subject();

          toastService = TestBed.inject(MepToastService);
          spyOn(toastService, 'success');
          spyOn(toastService, 'error');

          ordersFacade = TestBed.inject(OrdersFacade);
          spyOn(ordersFacade, 'deleteOrder');

          ordersFacade.isDeleteOrderSuccess$ = isDeleteOrderSuccess.asObservable();
          ordersFacade.isDeleteOrderFailure$ = isDeleteOrderFailure.asObservable();

          component.order = { ...mockOrder, phaseType: phaseType } as OrderResponse;
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
          component.orderLines = mockOrderLine.items;

          component['deleteOrder']('1');
        });

        it(`should display a success toast message when ${phaseType.toLowerCase} was successfully deleted`, () => {
          translocoService.translateObject = jasmine
            .createSpy('translateObject')
            .and.returnValue(<any>`The ${phaseType.toLowerCase} was successfully deleted`);

          isDeleteOrderSuccess.next(true);

          expect(toastService.success).toHaveBeenCalledWith(
            `The ${phaseType.toLowerCase} was successfully deleted`,
            null,
            800
          );
        });

        it(`should display an error toast message when ${phaseType.toLowerCase} was not successfully deleted`, () => {
          translocoService.translateObject = jasmine
            .createSpy('translateObject')
            .and.returnValue(`Failed to delete the ${phaseType.toLowerCase}`);

          isDeleteOrderFailure.next(true);

          expect(toastService.error).toHaveBeenCalledWith(`Failed to delete the ${phaseType.toLowerCase}`, null, 800);
        });
      });
    });
  });

  describe('Quantity Changed', () => {
    let isRecalculateOrderLineFailureSubject;
    let ordersFacade: OrdersFacade;
    let toastService: MepToastService;
    beforeEach(() => {
      ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'orderLineQuantityUpdated');
      isRecalculateOrderLineFailureSubject = new Subject();
      ordersFacade.isRecalculateOrderLineFailure$ = isRecalculateOrderLineFailureSubject.asObservable();
      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('ordersGrid.saveOrderQuantityUpdateFailed' as any)
        .and.returnValue(<any>'saveOrderQuantityUpdateFailed');
    });

    it('should call orderQuantityUpdated when the quantity cell is edited', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const rowUpdateArgs = <any>{
        newData: { requestPricing: { quantity: 2 } },
        oldData: {
          id: 'test-id',
          unitPrice: 100,
          uom: 1,
          quantity: 1,
        },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);

      expect(ordersFacade.orderLineQuantityUpdated).toHaveBeenCalled();
    });

    it('should emit the orderLineChanged event when the quantity cell is edited', () => {
      spyOn(component.orderLineChanged, 'emit');
      ordersFacade.isRecalculateOrderLineFailure$ = isRecalculateOrderLineFailureSubject.asObservable();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const rowUpdateArgs = <any>{
        newData: { requestPricing: { quantity: 2 } },
        oldData: {
          id: 'test-id',
        },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);

      expect(component.orderLineChanged.emit).toHaveBeenCalledWith('test-id');
    });

    describe('Recalculate order line result ', () => {
      it('should show toast message when order line recalcullation failed', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const rowUpdateArgs = <any>{
          newData: { requestPricing: { quantity: 2 } },
          oldData: {
            id: 'test-id',
          },
        };

        mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
        isRecalculateOrderLineFailureSubject.next();
        expect(toastService.error).toHaveBeenCalledWith('saveOrderQuantityUpdateFailed');
      });
    });
  });

  describe('CostCode Changed', () => {
    it('should populate the orderLines with the castCode value from cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const rowUpdateArgs = <any>{
        newData: { costCode: 'costCodeValue', requestPricing: {} },
        oldData: {
          id: 'id-1',
          unitPrice: 100,
          uom: 1,
          requestPricing: { quantity: 1 },
        },
      };
      component.orderLines = mockOrderLine.items;

      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);

      expect(component.orderLines[0].costCode).toEqual('costCodeValue');
    });
  });

  describe('Sync Order Event', () => {
    it('should call the syncOrderEvent when the ErpSync button was clicked', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.erpSync.status = { value: ProgressStatusEnum.Pending };
      ordersFacade.order$ = of(mockOrder);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      component.syncToERPButtonEnabled = false;
      component.isSendToERPEnabled = true;

      fixture.detectChanges();
      spyOn(component, 'syncOrderEvent').and.callThrough();

      const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP'));
      btnSyncToERP.triggerEventHandler('click', null);

      expect(component.syncOrderEvent).toHaveBeenCalled();
    });

    it('should set the synOrderButtonClicked to true when was emit syncOrderEvent', () => {
      component.synOrderButtonClicked.emit = jasmine.createSpy('emit');
      component.syncOrderEvent(true);

      expect(component.synOrderButtonClicked.emit).toHaveBeenCalledWith(true);
    });
  });

  describe('Sync to ERP button', () => {
    it('should be visible when isSendToERPEnabled$ is true', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.erpSync.status = { value: ProgressStatusEnum.Pending };
      ordersFacade.order$ = of(mockOrder);

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('orders.orderItems.sendToERP', undefined, 'en')
        .and.returnValue('translated-label');

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      component.isSendToERPEnabled = true;
      fixture.detectChanges();

      const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP')).nativeElement as HTMLButtonElement;
      expect(btnSyncToERP.textContent).toContain('translated-label');
    });

    it('should not be visible when isSendToERPEnabled$ is false', () => {
      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      component.isSendToERPEnabled = false;
      fixture.detectChanges();

      const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP'));
      expect(btnSyncToERP).toBeNull();
    });

    it('should be disable when order status is not "Ordered"', () => {
      const stateService = TestBed.inject(StateService);
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.erpSync = new ErpSync();
      ordersFacade.order$ = of(mockOrder);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.componentInstance.syncToERPButtonEnabled = false;
      component = fixture.componentInstance;
      component.isSendToERPEnabled = true;
      fixture.detectChanges();

      const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP')).nativeElement as HTMLButtonElement;
      expect(btnSyncToERP.disabled).toBeTruthy();
    });

    it('should be enabled when order status is "Ordered"', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.erpSync.status = { value: ProgressStatusEnum.Pending };
      ordersFacade.order$ = of(mockOrder);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.componentInstance.syncToERPButtonEnabled = true;
      component = fixture.componentInstance;
      component.isSendToERPEnabled = true;
      fixture.detectChanges();

      const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP')).nativeElement as HTMLButtonElement;
      expect(btnSyncToERP.disabled).toBeFalsy();
    });

    it('should display the error-toast message when order items don`t have a valid cost code', () => {
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('orders.orderItems.costCodeItemsWarning')
        .and.returnValue('Please complete the cost code for all purchase order items');

      mockOrderLine.items[0].costCode = undefined;
      component.orderLines = mockOrderLine.items;

      component.syncOrder();
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith(
        'Please complete the cost code for all purchase order items',
        null,
        3000
      );
    });

    it('should display the error-toast message when order contains an item with invalid price', () => {
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('orders.orderItems.priceOfItemWarning')
        .and.returnValue('The price of item is 0. Please remove this item.');

      mockOrderLine.items[0].requestPricing.totalPrice = 0;
      component.orderLines = mockOrderLine.items;

      component.syncOrder();
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('The price of item is 0. Please remove this item.', null, 3000);
    });
  });

  describe('Accept all changes', () => {
    [
      {
        orderLines: {
          items: [
            {
              id: 'id-1',
              requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
              responsePricing: { quantity: 5, totalPrice: 10 },
            },
          ],
        } as Paginated<OrderLineResponse>,
      },
      {
        orderLines: {
          items: [
            {
              id: 'id-1',
              requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
              responsePricing: { quantity: 10, totalPrice: 1 },
            },
          ],
        } as Paginated<OrderLineResponse>,
      },
      {
        orderLines: {
          items: [
            {
              id: 'id-1',
              requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
              responsePricing: { quantity: 5, totalPrice: 100 },
            },
          ],
        } as Paginated<OrderLineResponse>,
      },
    ].forEach((testData) => {
      it('should call setOrderLinesResolution if there is at least an order line with resolution changes pending', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);

        spyOn(ordersFacade, 'setOrderLinesResolution');

        const fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        component.orderLines = testData.orderLines.items;
        fixture.detectChanges();

        component.acceptAllChanges();

        expect(ordersFacade.setOrderLinesResolution).toHaveBeenCalledTimes(1);
        expect(ordersFacade.setOrderLinesResolution).toHaveBeenCalledOnceWith(['id-1'], ResolutionEnum.Accepted);
      });
    });

    [
      {
        orderLines: {
          items: [
            {
              id: 'id-1',
              requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
              responsePricing: { unitPrice: 10, totalPrice: 10 },
            },
          ],
        } as Paginated<OrderLineResponse>,
      },
      {
        orderLines: {
          items: [
            {
              id: 'id-2',
              requestPricing: { quantity: 10, totalPrice: 20 } as Pricing,
              responsePricing: { quantity: 0, totalPrice: 20 },
            },
          ],
        } as Paginated<OrderLineResponse>,
      },
      {
        orderLines: {
          items: [
            {
              id: 'id-3',
              requestPricing: { quantity: 10, totalPrice: 25 } as Pricing,
              responsePricing: { quantity: 0, totalPrice: 25 },
            },
          ],
        } as Paginated<OrderLineResponse>,
      },
    ].forEach((testData) => {
      it('should not call setOrderLinesResolution if there is no order line with resolution changes pending', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);

        spyOn(ordersFacade, 'setOrderLinesResolution');

        const fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        component.orderLines = testData.orderLines.items;
        fixture.detectChanges();

        component.acceptAllChanges();

        expect(ordersFacade.setOrderLinesResolution).not.toHaveBeenCalled();
      });
    });
  });

  describe('Accept all changes button', () => {
    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
    ].forEach((testData) => {
      it(`should not be visible when the order is ${testData.order.isDigital} and status is ${testData.order.status}`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);

        const fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        component.orderLines = [
          {
            id: 'id-1',
            requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
            responsePricing: { quantity: 10, totalPrice: 10 } as Pricing,
          },
        ] as OrderLineResponse[];
        fixture.detectChanges();

        const btnAcceptAllChanges = fixture.debugElement.query(By.css('#btnAcceptAllChanges'));
        expect(btnAcceptAllChanges).toBeNull();
      });
    });

    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
    ].forEach((testData) => {
      it(`should be visible when the order is digital with ${testData.order.status}`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);

        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('orders.orderItems.acceptAllChanges', undefined, 'en')
          .and.returnValue('Accept all changes');

        const fixture = TestBed.createComponent(OrderItemsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const btnAcceptAllChanges = fixture.debugElement.query(By.css('#btnAcceptAllChanges'))
          .nativeElement as HTMLButtonElement;
        expect(btnAcceptAllChanges).not.toBeNull();
        expect(btnAcceptAllChanges.textContent).toContain('Accept all changes');
      });
    });

    it(`should be disabled when there is no order line with resolution changes pending`, () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      component.orderLines = [
        {
          id: 'id-1',
          requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
          responsePricing: { quantity: 10, totalPrice: 10 } as Pricing,
        },
      ] as OrderLineResponse[];
      fixture.detectChanges();

      const btnAcceptAllChanges = fixture.debugElement.query(By.css('#btnAcceptAllChanges'))
        .nativeElement as HTMLButtonElement;
      expect(btnAcceptAllChanges.disabled).toBeTrue();
    });

    it(`should be disabled when status is resubmitted`, () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      component.orderLines = [
        {
          id: 'id-1',
          requestPricing: { quantity: 10 } as Pricing,
          responsePricing: { quantity: 10, totalPrice: 10 } as Pricing,
        },
      ] as OrderLineResponse[];
      fixture.detectChanges();

      const btnAcceptAllChanges = fixture.debugElement.query(By.css('#btnAcceptAllChanges'))
        .nativeElement as HTMLButtonElement;
      expect(btnAcceptAllChanges.disabled).toBeTrue();
    });

    it(`should be enabled when there is at least an order line with resolution changes pending`, () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse);
      ordersFacade.orderLines$ = of({
        items: [
          {
            id: 'id-1',
            requestPricing: { quantity: 10, totalPrice: 10 } as Pricing,
            responsePricing: { quantity: 10, totalPrice: 0.5 } as Pricing,
            resolution: ResolutionEnum.NoAction,
          },
        ],
      } as Paginated<OrderLineResponse>);

      const fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnAcceptAllChanges = fixture.debugElement.query(By.css('#btnAcceptAllChanges'))
        .nativeElement as HTMLButtonElement;
      expect(btnAcceptAllChanges.disabled).toBeFalse();
    });
  });

  describe('ngOnChanges', () => {
    it('the setupDatasource should be called', () => {
      let fixture = TestBed.createComponent(OrderItemsComponent);
      let component = fixture.componentInstance;

      const ordersFacade = TestBed.inject(OrdersFacade);
      const setupDatasource = spyOn(component, 'setupDatasource');

      ordersFacade.order$ = of(mockOrder);
      ordersFacade.orderLines$ = of(mockOrderLines);
      component.order = mockOrder;

      component.ngOnChanges();

      expect(setupDatasource).toHaveBeenCalled();
    });
  });

  describe('Sync Order', () => {
    let ordersFacade: OrdersFacade;
    let toastService: MepToastService;
    let dialogConfirmation: Subject<boolean>;
    let dialogService: MepDialogService;
    let mepAuthenticate: MepAuthenticateFacade;
    let stateService: StateService;
    let isSyncOrderSuccessSubject: Subject<any>;
    let isSyncOrderFailureSubject: Subject<any>;

    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('orders.orderItems.syncCompleted' as any)
        .and.returnValue(<any>'sync completed');

      isSyncOrderSuccessSubject = new Subject();
      isSyncOrderFailureSubject = new Subject();

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');

      ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'syncOrder');
      spyOn(ordersFacade, 'saveOrder');
      spyOn(ordersFacade, 'orderSelected');

      const sessionToken = {
        uuid: 'uuid-test',
        name: 'name-test',
        email: 'email-test',
      } as SessionToken;

      mepAuthenticate = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticate.sessionToken$ = of(sessionToken);

      stateService = TestBed.inject(StateService);
      stateService.isSendToERPEnabled$ = of(true);

      ordersFacade.isSyncOrderSuccess$ = isSyncOrderSuccessSubject.asObservable();
      ordersFacade.isSyncOrderFailure$ = isSyncOrderFailureSubject.asObservable();

      dialogConfirmation = new Subject<boolean>();
      dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'customDialog').and.returnValue({
        afterClosed$: dialogConfirmation.asObservable(),
      });

      ordersFacade.order$ = of(mockOrder);
      component.order = mockOrder;
      component.orderLines = mockOrderLine.items;
      component.syncDateTime = undefined;

      component.syncOrder();
    });

    it('should display a delete confirmation dialog', () => {
      const translationKey = `${component.translationBaseSelector}.syncConfirmation.`;
      expect(dialogService.customDialog).toHaveBeenCalledWith({
        title: translationKey + 'title',
        message: translationKey + 'message',
        primaryButtonText: translationKey + 'continue',
        secondaryButtonText: translationKey + 'cancel',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
      } as MEPDialogOptions);
    });

    describe('sync confirmed dialog', () => {
      beforeEach(() => {
        dialogConfirmation.next(true);
      });

      it('should sync order and save on dataBase that sync was made', () => {
        const fixture = TestBed.createComponent(OrderItemsComponent);
        const component = fixture.componentInstance;

        isSyncOrderSuccessSubject.next(true);
        ordersFacade.order$ = of(mockOrder);
        component.order = mockOrder;

        fixture.detectChanges();

        expect(ordersFacade.syncOrder).toHaveBeenCalled();
        expect(component.syncDateTime).toEqual(undefined);
      });

      it('should display error-toast message', () => {
        const translocoService = TestBed.inject(TranslocoService);

        spyOn(translocoService, 'translate')
          .withArgs('orders.orderItems.syncFailed', { orderNumber: component.order.number, reason: 'reason' })
          .and.returnValue('Purchase Order purchase-order-no-1 sync failed because reason');

        isSyncOrderFailureSubject.next({ reason: 'reason', type: 'action' });
        fixture.detectChanges();

        expect(component.syncDateTime).toEqual(undefined);
        expect(toastService.error).toHaveBeenCalledWith(
          'Purchase Order purchase-order-no-1 sync failed because reason',
          null,
          3000
        );
      });
    });

    describe('sync cancelled dialog', () => {
      beforeEach(() => {
        dialogConfirmation.next(false);
      });

      it('should not sync order and not save on dataBase that sync was made', () => {
        isSyncOrderFailureSubject.next(true);
        fixture.detectChanges();

        expect(ordersFacade.syncOrder).not.toHaveBeenCalled();
        expect(component.syncDateTime).toEqual(undefined);
      });

      it('should display error-toast message', () => {
        expect(component.syncDateTime).toEqual(undefined);
        expect(toastService.error).not.toHaveBeenCalled();
      });
    });
  });

  describe('Order Totals', () => {
    beforeEach(() => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.activeOrderLines$ = of([
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          componentName: 'componentName-1',
          id: 'id-1',
          isDeleted: false,
          manufacturerName: 'manufacturer-1',
          orderId: 'order-id-1',
          size: 'size-1',
          costCode: '1',
          resolution: ResolutionEnum.Accepted,
          supplierPrice: 0,
          supplierQuantity: 0,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100,
          },
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          componentId: 'component-id-2',
          componentName: 'description-2',
          id: 'id-2',
          isDeleted: false,
          manufacturerName: 'manufacturer-2',
          orderId: 'order-id-2',
          size: 'size-2',
          costCode: '1',
          resolution: ResolutionEnum.Accepted,
          supplierPrice: 0,
          supplierQuantity: 0,
          requestPricing: {
            currency: 'USD',
            unitPrice: 20,
            uomQuantity: 1,
            quantity: 20,
            totalPrice: 400,
          },
        },
      ] as OrderLineResponse[]);

      fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
    it('should show total cost of order', () => {
      const totalOrderCost = fixture.debugElement.query(By.css('#orderTotalCost .order-total-value'))
        .nativeElement as HTMLLabelElement;
      expect(totalOrderCost.innerText).toEqual('$500.00');
    });

    it('should show total quantity of order', () => {
      const totalOrderQuantity = fixture.debugElement.query(By.css('#orderTotalQuantity .order-total-value'))
        .nativeElement as HTMLLabelElement;
      expect(totalOrderQuantity.innerText).toEqual('30.00');
    });

    it('should return zero if activeOrderLines have no items', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.activeOrderLines$ = of([]);

      fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component['calculateOrderTotal']('requestPricing.quantity');
      const totalOrderQuantity = fixture.debugElement.query(By.css('#orderTotalQuantity .order-total-value'))
        .nativeElement as HTMLLabelElement;

      expect(totalOrderQuantity.innerText).toEqual('0.00');
    });
  });

  describe('Cell editing changed event', () => {
    it('should emit an event to notify a cell is editing when a cell edit starts', () => {
      component.editingChanged.emit = jasmine.createSpy('emit');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onEditingStart({} as any);

      expect(component.editingChanged.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event to notify a cell is no longer being edited when editing is cancelled', () => {
      component.editingChanged.emit = jasmine.createSpy('emit');
      component.orderLineSavedInGrid.emit = jasmine.createSpy('emit');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onEditCanceled({} as any);

      expect(component.editingChanged.emit).toHaveBeenCalledWith(false);
      expect(component.orderLineSavedInGrid.emit).toHaveBeenCalledWith(false);
    });

    it('should emit an event to notify a cell is no longer being edited when editing is complete', () => {
      component.editingChanged.emit = jasmine.createSpy('emit');
      component.orderLineSavedInGrid.emit = jasmine.createSpy('emit');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowUpdated({} as any);

      expect(component.editingChanged.emit).toHaveBeenCalledWith(false);
      expect(component.orderLineSavedInGrid.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event to notify a cell is no longer being edited when editing is complete onSave grid event', () => {
      component.orderLineSavedInGrid.emit = jasmine.createSpy('emit');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onSaved({} as any);

      expect(component.orderLineSavedInGrid.emit).toHaveBeenCalledWith(true);
    });
  });

  describe('Preventing focus loss after cell editing', () => {
    let mepGrid: MEPGridComponent;
    let event: any;

    beforeEach(() => {
      fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      event = <any>{
        rowIndex: 1,
        column: {
          allowEditing: true,
        },
        columnIndex: 1,
      };
      mepGrid = (<any>{
        dxGrid: {
          instance: {
            beginUpdate: () => {},
            endUpdate: () => {},
            columnOption: (id: string, optionName: string, optionValue: string) => {},
            getCellElement: jasmine.createSpy('getCellElement').and.returnValue(HTMLElement),
            focus: jasmine.createSpy('focus'),
          },
        },
      }) as MEPGridComponent;
      component.setGridInitialization = mepGrid;
    });

    it('should focus the selected cell after clicking it', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      grid.gridOptions.onCellClick(event);

      expect(mepGrid.dxGrid.instance.focus).toHaveBeenCalled();
    });

    [
      { rowIndex: -1, column: { allowEditing: true }, columnIndex: 1 } as any,
      { rowIndex: -1, column: { allowEditing: false }, columnIndex: 1 } as any,
    ].forEach((event) => {
      it('should not focus when there is not selected row in the grid', () => {
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

        grid.gridOptions.onCellClick(event);

        expect(mepGrid.dxGrid.instance.focus).not.toHaveBeenCalled();
        expect(mepGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
      });
    });

    it('should not focus when it is not an editable cell', () => {
      event.rowIndex = 1;
      event.column.allowEditing = false;
      event.columnIndex = 1;

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      grid.gridOptions.onCellClick(event);

      expect(mepGrid.dxGrid.instance.focus).not.toHaveBeenCalled();
      expect(mepGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
    });

    it('should not focus when it is clicked outside the grid', () => {
      event.rowIndex = null;
      event.column.allowEditing = null;
      event.columnIndex = null;

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      grid.gridOptions.onCellClick(event);

      expect(mepGrid.dxGrid.instance.focus).not.toHaveBeenCalled();
      expect(mepGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
    });
  });

  describe('On row prepared', () => {
    let component: OrderItemsComponent;
    let event: any;

    beforeEach(() => {
      fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      event = <any>{
        data: {
          supplierQuantity: 0,
        },
        rowElement: {
          children: [
            {
              style: {
                textDecoration: '',
              },
            },
            {
              style: {
                textDecoration: 'line-through',
              },
            },
          ],
        },
      };
    });

    [
      { isDigital: true, status: { value: OrderStatusEnum.Draft } } as OrderResponse,
      { isDigital: true, status: { value: OrderStatusEnum.Ordered } } as OrderResponse,
      { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse,
      { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse,
      { isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse,
      { isDigital: true, status: { value: OrderStatusEnum.Declined } } as OrderResponse,
      { isDigital: false, status: { value: OrderStatusEnum.Draft } } as OrderResponse,
      { isDigital: false, status: { value: OrderStatusEnum.Ordered } } as OrderResponse,
      { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse,
      { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse,
      { isDigital: false, status: { value: OrderStatusEnum.Declined } } as OrderResponse,
      { isDigital: false, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse,
    ].forEach((order) => {
      it(`should not set text decoration of all columns of the order item that has supplier quantity greater than zero and the order is ${
        order.isDigital ? 'digital' : 'non digital'
      } with status ${order.status}`, () => {
        event.data = {
          responsePricing: {
            quantity: 10,
          },
        };
        component.order = order;
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;

        mepGrid.gridOptions.onRowPrepared(event);

        expect(event.rowElement.children[0].style.textDecoration).toEqual('');
      });
    });

    [
      { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse,
      { isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse,
    ].forEach((order) => {
      it(`should set text decoration to line-through of all columns of the order item that has zero supplier quantity and the order is digital in ${order.status}`, () => {
        component.order = order;
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        mepGrid.gridOptions.onRowPrepared(event);

        expect(event.rowElement.children[0].style.textDecoration).toEqual('line-through');
      });
    });
  });

  describe('Grid Edibility >', () => {
    let orderSubject: Subject<OrderResponse>;
    let mepGrid: MEPGridComponent;
    beforeEach(() => {
      orderSubject = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      const gridConfig = TestBed.inject(OrderItemsGridConfig);
      spyOn(gridConfig, 'getGridOptions').and.returnValue({
        height: '500px',
        editing: {},
        columns: [
          {
            dataField: 'costCode',
            allowEditing: true,
          },
          {
            dataField: 'requestPricing.quantity',
            allowEditing: true,
          },
        ] as MEPColumnOptions[],
        dataSource: [],
        toolbarOptions: {} as MEPToolbarOptions,
      });
      fixture = TestBed.createComponent(OrderItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = {
        dxGrid: {
          instance: {
            beginUpdate: () => {},
            endUpdate: () => {},
            columnOption: (id: string, optionName: string, optionValue: string) => {},
          },
        },
      } as MEPGridComponent;
      component.setGridInitialization = mepGrid;
    });

    describe('Disable Column Editing >', () => {
      (
        [
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Submitted },
            erpSync: { status: { value: ProgressStatusEnum.Pending } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.ChangesPending },
            erpSync: { status: { value: OrderStatusEnum.ChangesPending } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Resubmitted },
            erpSync: { status: { value: ProgressStatusEnum.Pending } },
          },
        ] as OrderResponse[]
      ).forEach((order) => {
        describe(`${order.isDigital ? 'Digital' : 'Non Digital'} > ${order.status}`, () => {
          it('should call begin update', () => {
            spyOn(mepGrid.dxGrid.instance, 'beginUpdate');

            orderSubject.next(mockOrder);

            expect(mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
          });

          it('should not allow editing', () => {
            const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

            mockOrder.status.value = OrderStatusEnum.Submitted;
            orderSubject.next(mockOrder);

            expect(columnOptionSpy.calls.all()[0].args).toEqual(['costCode', 'allowEditing', false]);
            expect(columnOptionSpy.calls.all()[2].args).toEqual(['requestPricing.quantity', 'allowEditing', false]);
          });

          it('should add readonly css class', () => {
            const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

            mockOrder.status.value = OrderStatusEnum.Submitted;
            orderSubject.next(mockOrder);

            const readyOnlyCSS = addOrRemoveReadOnlyCSS(false, undefined);
            expect(columnOptionSpy.calls.all()[1].args).toEqual(['costCode', 'cssClass', readyOnlyCSS]);
            expect(columnOptionSpy.calls.all()[3].args).toEqual(['requestPricing.quantity', 'cssClass', readyOnlyCSS]);
          });

          it('should call end update', () => {
            spyOn(mepGrid.dxGrid.instance, 'endUpdate');

            mockOrder.status.value = OrderStatusEnum.Submitted;
            orderSubject.next(mockOrder);

            expect(mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
          });
        });
      });
    });

    describe('Enable Column Editing >', () => {
      (
        [
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Draft },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Ordered },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Draft },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Submitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Ordered },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.ChangesPending },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Resubmitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
        ] as OrderResponse[]
      ).forEach((order) => {
        describe(`${order.isDigital ? 'Digital' : 'Non Digital'} > ${order.status}`, () => {
          it('should call begin update', () => {
            spyOn(mepGrid.dxGrid.instance, 'beginUpdate');

            orderSubject.next(order);

            expect(mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
          });

          it('should allow editing', () => {
            const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

            orderSubject.next(order);

            expect(columnOptionSpy.calls.all()[0].args).toEqual(['costCode', 'allowEditing', true]);
            expect(columnOptionSpy.calls.all()[2].args).toEqual(['requestPricing.quantity', 'allowEditing', true]);
          });

          it('should not add readonly css class', () => {
            const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

            orderSubject.next(order);

            const readyOnlyCSS = addOrRemoveReadOnlyCSS(true, undefined);
            expect(columnOptionSpy.calls.all()[1].args).toEqual(['costCode', 'cssClass', readyOnlyCSS]);
            expect(columnOptionSpy.calls.all()[3].args).toEqual(['requestPricing.quantity', 'cssClass', readyOnlyCSS]);
          });

          it('should call end update', () => {
            spyOn(mepGrid.dxGrid.instance, 'endUpdate');

            orderSubject.next(order);

            expect(mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
          });
        });
      });
    });

    describe('Enable Column Visibility > Digital > Pending Changes Order >', () => {
      it('should call begin update', () => {
        spyOn(mepGrid.dxGrid.instance, 'beginUpdate');

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          erpSync: { status: { value: ProgressStatusEnum.InProgress } },
        } as OrderResponse);

        expect(mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
      });

      it('should be visible', () => {
        const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          erpSync: { status: { value: ProgressStatusEnum.InProgress } },
        } as OrderResponse);

        expect(columnOptionSpy.calls.all()[4].args).toEqual(['supplierPrice', 'visible', true]);
        expect(columnOptionSpy.calls.all()[5].args).toEqual(['supplierQuantity', 'visible', true]);
        expect(columnOptionSpy.calls.all()[6].args).toEqual(['resolution', 'visible', true]);
      });

      it('should call end update', () => {
        spyOn(mepGrid.dxGrid.instance, 'endUpdate');

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          erpSync: { status: { value: ProgressStatusEnum.InProgress } },
        } as OrderResponse);

        expect(mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
      });
    });

    describe('Disable Column Visibility >', () => {
      (
        [
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Draft },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Ordered },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Submitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Draft },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Submitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Ordered },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.ChangesPending },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Resubmitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
        ] as OrderResponse[]
      ).forEach((order) => {
        describe(`${order.isDigital ? 'Digital' : 'Non Digital'} > ${order.status}`, () => {
          it('should call begin update', () => {
            spyOn(mepGrid.dxGrid.instance, 'beginUpdate');

            orderSubject.next(order);

            expect(mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
          });

          it('should be invisible', () => {
            const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

            orderSubject.next(order);

            expect(columnOptionSpy.calls.all()[4].args).toEqual(['supplierPrice', 'visible', false]);
            expect(columnOptionSpy.calls.all()[5].args).toEqual(['supplierQuantity', 'visible', false]);
            expect(columnOptionSpy.calls.all()[6].args).toEqual(['resolution', 'visible', false]);
          });

          it('should call end update', () => {
            spyOn(mepGrid.dxGrid.instance, 'endUpdate');

            orderSubject.next(order);

            expect(mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
          });
        });
      });
    });

    describe('Edit Column Caption > Digital > Pending Changes Order >', () => {
      it('should call begin update', () => {
        spyOn(mepGrid.dxGrid.instance, 'beginUpdate');

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          erpSync: { status: { value: ProgressStatusEnum.InProgress } },
        } as OrderResponse);

        expect(mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
      });

      it('should change caption', () => {
        const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          erpSync: { status: { value: ProgressStatusEnum.InProgress } },
        } as OrderResponse);

        expect(columnOptionSpy.calls.all()[7].args).toEqual([
          'totalPrice',
          'caption',
          'orders.orderItems.submittedPrice',
        ]);
        expect(columnOptionSpy.calls.all()[8].args).toEqual([
          'quantity',
          'caption',
          'orders.orderItems.submittedQuantity',
        ]);
      });

      it('should call end update', () => {
        spyOn(mepGrid.dxGrid.instance, 'endUpdate');

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.ChangesPending },
          erpSync: { status: { value: ProgressStatusEnum.InProgress } },
        } as OrderResponse);

        expect(mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
      });
    });

    describe('Restore Column Caption >', () => {
      (
        [
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Draft },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Ordered },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: true,
            status: { value: OrderStatusEnum.Submitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Draft },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Submitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Ordered },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.ChangesPending },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
          {
            isDigital: false,
            status: { value: OrderStatusEnum.Resubmitted },
            erpSync: { status: { value: ProgressStatusEnum.InProgress } },
          },
        ] as OrderResponse[]
      ).forEach((order) => {
        describe(`${order.isDigital ? 'Digital' : 'Non Digital'} > ${order.status}`, () => {
          it('should call begin update', () => {
            spyOn(mepGrid.dxGrid.instance, 'beginUpdate');

            orderSubject.next(order);

            expect(mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
          });

          it('should restore to previous caption', () => {
            const columnOptionSpy = spyOn(mepGrid.dxGrid.instance, 'columnOption');

            orderSubject.next(order);

            expect(columnOptionSpy.calls.all()[7].args).toEqual(['totalPrice', 'caption', 'orders.orderItems.price']);
            expect(columnOptionSpy.calls.all()[8].args).toEqual(['quantity', 'caption', 'orders.orderItems.quantity']);
          });

          it('should call end update', () => {
            spyOn(mepGrid.dxGrid.instance, 'endUpdate');

            orderSubject.next(order);

            expect(mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
          });
        });
      });
    });
  });

  describe('onCellPrepared', () => {
    ['costCode', 'quantity'].forEach((columnName) => {
      it(`should set the id of input for column = ${columnName}`, () => {
        const fakeElement = <any>{
          column: { name: columnName },
          cellElement: {
            querySelector: () => {},
            querySelectorAll: () => {},
          },
        };
        const inputElement = { id: '', name: 'test-input' };

        columnName === 'costCode'
          ? (fakeElement.cellElement.querySelector = () => inputElement)
          : (fakeElement.cellElement.querySelectorAll = () => [inputElement, inputElement]);
        component.gridOptions.onCellPrepared(fakeElement);

        let expectedResponse = `input${columnName.charAt(0).toUpperCase() + columnName.slice(1)}`;
        expect(inputElement.id).toEqual(expectedResponse);
      });
    });
  });

  describe('initializeERPStatus', () => {
    [
      [ProgressStatusEnum.Completed, 'orders.orderItems.erpSyncedCompleted'],
      [ProgressStatusEnum.Failed, 'orders.orderItems.erpSyncedFailed'],
      [ProgressStatusEnum.InProgress, 'orders.orderItems.erpSyncedSubmitted'],
      [ProgressStatusEnum.Pending, ''],
    ].forEach((status) => {
      it(`should handle the status when = ${status}`, () => {
        var order = new OrderResponse();
        order.erpSync = {
          status: { value: ProgressStatusEnum[status[0]], reason: '' },
          erpJobCode: '',
          vendorCode: '',
          glCode: '',
          syncDateTime: new Date(),
        };

        component.initializeERPStatus(order);

        expect(component.erpStatusDisplay).toEqual(status[1]);
      });
    });
  });

  describe('SetupGridHeight', () => {
    let orderSubject: Subject<OrderResponse>;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      orderSubject = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();

      mepGrid = {
        dxGrid: {
          height: undefined,
        },
      } as MEPGridComponent;
    });

    it('should set the height of grid to 500px when order is not digital', () => {
      component.setGridInitialization = mepGrid;
      mockOrder.isDigital = false;
      orderSubject.next(mockOrder);

      component['setGridHeight'](mockOrder);

      expect(mepGrid.dxGrid.height).toEqual('500px');
    });

    [
      { status: OrderStatusEnum.Draft },
      { status: OrderStatusEnum.Declined },
      { status: OrderStatusEnum.Ordered },
      { status: OrderStatusEnum.Resubmitted },
      { status: OrderStatusEnum.Submitted },
    ].forEach((testData) => {
      it('should set the height of grid to 450px when order is digital and status Draft', () => {
        component.setGridInitialization = mepGrid;
        mockOrder.isDigital = true;
        mockOrder.status.value = testData.status;
        orderSubject.next(mockOrder);

        component['setGridHeight'](mockOrder);

        expect(mepGrid.dxGrid.height).toEqual('450px');
      });
    });

    it('should set the height of grid to 385px when order is digital and status ChangesPending', () => {
      component.setGridInitialization = mepGrid;
      mockOrder.isDigital = true;
      mockOrder.status.value = OrderStatusEnum.ChangesPending;
      orderSubject.next(mockOrder);

      component['setGridHeight'](mockOrder);

      expect(mepGrid.dxGrid.height).toEqual('385px');
    });
  });
});
