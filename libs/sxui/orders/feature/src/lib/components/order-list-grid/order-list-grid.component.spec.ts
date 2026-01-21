import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { provideZoneChangeDetection } from '@angular/core';
import { EMPTY, of } from 'rxjs';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { MockService, MockComponent, MockDirective } from 'ng-mocks';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { OrderListGridComponent } from './order-list-grid.component';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { By } from '@angular/platform-browser';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {MEPAppliedResultFilterComponent } from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { Navigation, NavigationExtras, Router } from '@angular/router';
import { OrderStatusEnum, OrderSummaryResponse, ProcurementPage } from '@hcworkspace/sxui/orders/model';

describe('OrderListGridComponent', () => {
  let component: OrderListGridComponent;
  let fixture: ComponentFixture<OrderListGridComponent>;
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>;

  beforeEach(waitForAsync(() => {
    const mockGridOptions = () => ({
      height: '500px',
      editing: {},
      columns: [{}] as any,
      dataSource: [],
    });

    const gridConfigFactoryStub = MockService(OrderListGridConfig, {
      getGridOptions: () => mockGridOptions(),
    });

    const gridColumnDefinitionStub = MockService(OrderListGridColumnDefinition, {
      id: {
        dataField: 'id',
      },
      supplier: {
        dataField: 'supplier',
      },
      projectName: {
        dataField: 'projectName',
      },
      bomName: {
        dataField: 'bomName',
      },
      needByDate: {
        dataField: 'needByDate',
      },
      lastModified: {
        dataField: 'lastModified',
      },
      totalOrderAmount: {
        dataField: 'totalOrderAmount',
      },
      totalOfItems: {
        dataField: 'totalOfItems',
      },
      status: {
        dataField: 'status',
      },
    });

    const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
      isTranslationLoaded$: of(true),
    });

    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      orderSummaries$: EMPTY,
      orderLines$: EMPTY,
      isLoadOrder$: EMPTY,
      orderIds$: EMPTY,
      ordersBreadcrumbs$: EMPTY,
      orderSelected: () => {},
      deleteOrder: () => {},
      isDeleteOrderSuccess$: EMPTY,
      isDeleteOrderFailure$: EMPTY,
    });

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
      status: { value: OrderStatusEnum.Draft }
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
      status: { value: OrderStatusEnum.Draft }
    } as OrderSummaryResponse;

    mockOrderSummaries = {
      items: [mockOrderSummary1, mockOrderSummary2],
      itemCount: 2,
      totalPages: 2,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 2,
      totalOrders: 1,
      totalQuotes: 1
    } as ProcurementPage<OrderSummaryResponse>

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, MEPAppliedResultFilterComponent
      ],
      declarations: [OrderListGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: OrderListGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
        { provide: OrderListGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('100%');
    });

    it('should set the width to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should set the "No Data" message when there is no data available and stop spinner', () => {
      const fixture = TestBed.createComponent(OrderListGridComponent);
      const component = fixture.componentInstance;
      const ordersFacade = TestBed.inject(OrdersFacade);

      ordersFacade.orderSummaries$ = of(undefined);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.noDataText).toEqual('orders.orderListGrid.noData');
      expect(component.isLoading).toEqual(false);
    });

    it('should populate grid with data received from server and stop spinner', () => {
      const fixture = TestBed.createComponent(OrderListGridComponent);
      const component = fixture.componentInstance;
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrderSummaries.totalPages = 1;
      ordersFacade.orderSummaries$ = of(mockOrderSummaries);

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(mockOrderSummaries.items);
      expect(component.isLoading).toEqual(false);
    });

    it('should exclude projectName column from grid when it is configured not to show it', () => {
      fixture = TestBed.createComponent(OrderListGridComponent);
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const component = fixture.componentInstance;

      component.hiddenProjectColumn = true;
      fixture.detectChanges();

      expect(mepGrid.gridOptions.columns.find(column => column.dataField === 'projectName')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(10);
    });

    it('should allow sorting on multiple columns', () => {
      const fixture = TestBed.createComponent(OrderListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    });

    it('should show the icon for filtering', () => {
      const fixture = TestBed.createComponent(OrderListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.headerFilter.visible).toBeTrue();
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true }
    ].forEach((testCase) => {
      it('should show/not show the title of grid', () => {
        const fixture = TestBed.createComponent(OrderListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridTitle = mepGrid.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'quotesAndOrdersGridTitle'
        );

        expect(gridTitle).toBeTruthy();
        expect(gridTitle.id).toEqual('quotesAndOrdersGridTitle');
        expect(gridTitle.location).toEqual('before');
        expect(gridTitle.template).toEqual('labelToolbarItem');
        expect(gridTitle.visible).toEqual(testCase.exepected);
      });
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true }
    ].forEach((testCase) => {
      it('should show/not show the count of quotes and orders', () => {
        const fixture = TestBed.createComponent(OrderListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const counts = mepGrid.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'counts'
        );

        expect(counts).toBeTruthy();
        expect(counts.id).toEqual('counts');
        expect(counts.location).toEqual('after');
        expect(counts.template).toEqual('customHtmlAction');
        expect(counts.visible).toEqual(testCase.exepected);
      });
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true }
    ].forEach((testCase) => {
      it('should show/not show the dividerLine', () => {
        const fixture = TestBed.createComponent(OrderListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const counts = mepGrid.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'dividerLine'
        );

        expect(counts).toBeTruthy();
        expect(counts.id).toEqual('dividerLine');
        expect(counts.location).toEqual('after');
        expect(counts.template).toEqual('customHtmlAction');
        expect(counts.visible).toEqual(testCase.exepected);
      });
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true }
    ].forEach((testCase) => {
      it('should dispaly/not display the showAll button', () => {
        const fixture = TestBed.createComponent(OrderListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const showAll = mepGrid.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'showAllQuotesAndOrders'
        );

        expect(showAll).toBeTruthy();
        expect(showAll.id).toEqual('showAllQuotesAndOrders');
        expect(showAll.location).toEqual('after');
        expect(showAll.template).toEqual('linkWithImageAction');
        expect(showAll.imageSrc).toEqual('assets/icons/show-all.svg');
        expect(showAll.url).toEqual('/orders/quoteandorderlist')
        expect(showAll.visible).toEqual(testCase.exepected);
      });
    });

    it('should set the previous route when the show all is clicked', () => {
      const showAllBtn = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
        (i) => i.id === "showAllQuotesAndOrders"
      );
      const router = TestBed.inject(Router);

      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/order/1',
        },
      });

      showAllBtn.itemClicked({});

      let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

      expect(previousRoute.route).toEqual("/order/1");
    });

    it('should populate grid with data from state', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderSummaries$ = of(mockOrderSummaries);

      const fixture = TestBed.createComponent(OrderListGridComponent);
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      fixture.detectChanges();

      expect(mepGrid.gridOptions.dataSource).not.toBeNull();
      expect(mepGrid.gridOptions.dataSource).toEqual(mockOrderSummaries.items);
    });

    it('should get count of quotes and orders from state', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderSummaries$ = of(mockOrderSummaries);

      const fixture = TestBed.createComponent(OrderListGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.totalOrders).toEqual(mockOrderSummaries.totalOrders);
      expect(component.totalQuotes).toEqual(mockOrderSummaries.totalQuotes);
    });

    it('should set count of quotes and orders to 0 when no one order/quote is on state', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderSummaries$ = of(undefined);

      const fixture = TestBed.createComponent(OrderListGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.totalOrders).toEqual(0);
      expect(component.totalQuotes).toEqual(0);
    });
  });

  describe('ngOnChanges', () => {
    it('should clear filter', () => {
      fixture = TestBed.createComponent(OrderListGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = {
        instance: {
          clearFilter: jasmine.createSpy('clearFilter'),
        },
      } as any;

      component.ngOnChanges();

      expect(component.mepGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });
  });
});
