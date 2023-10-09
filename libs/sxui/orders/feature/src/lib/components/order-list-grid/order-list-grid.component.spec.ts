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
      po: {
        dataField: 'po',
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

      component.isProjectNameVisible = false;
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
  });

  describe('ngOnChanges', () => {
    it('should set isDataLoaded to false when initialLoadDone = true', () => {
      component.initialLoadDone = true;
      component.ngOnChanges();

      expect(component.isDataLoaded).toBe(false);
    });

    it('should set isDataLoaded to true when initialLoadDone = false', () => {
      component.initialLoadDone = false;
      component.ngOnChanges();

      expect(component.isDataLoaded).toBe(true);
    });
  });
});
