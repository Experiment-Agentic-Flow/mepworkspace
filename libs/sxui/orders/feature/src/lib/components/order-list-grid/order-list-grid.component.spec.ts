import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { EMPTY, of } from 'rxjs';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { MockService, MockComponent, MockDirective } from 'ng-mocks';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { OrderListGridComponent } from './order-list-grid.component';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {MEPAppliedResultFilterComponent } from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { Navigation, NavigationExtras, Router } from '@angular/router';

describe('OrderListGridComponent', () => {
  let component: OrderListGridComponent;
  let fixture: ComponentFixture<OrderListGridComponent>;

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

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), MEPAppliedResultFilterComponent],
      declarations: [OrderListGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: OrderListGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
        { provide: OrderListGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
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

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('en.orders.orderListGrid.noData');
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
