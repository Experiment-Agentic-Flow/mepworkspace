import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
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
import { FilterValuesService } from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { DxDataGridComponent } from 'devextreme-angular';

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

    const filterValuesServiceStub = MockService(FilterValuesService, {
      filterChanged$: new BehaviorSubject<DxDataGridComponent>(null),
      getFilterValues: () => new Map<string, string[]>(),
      clearFilter: () => {},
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
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [OrderListGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: OrderListGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
        { provide: OrderListGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: FilterValuesService, useFactory: () => filterValuesServiceStub },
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

  describe('clearFilter', () => {
    let filterValuesService: FilterValuesService;

    beforeEach(() => {
      filterValuesService = TestBed.inject(FilterValuesService);
    });

    it('should clear the filter when a matching filterId is found', () => {
      const appliedResultFilters = [
        { id: 'filter1', filterKey: 'key1', filterText: 'text1' },
        { id: 'filter2', filterKey: 'key2', filterText: 'text2' },
      ];
      const filterId = 'filter1';

      component.appliedResultFilters = appliedResultFilters;

      spyOn(filterValuesService, 'clearFilter');

      component.clearFilter(filterId);

      expect(filterValuesService.clearFilter).toHaveBeenCalledWith(component.dxGrid, 'key1', 'text1');
    });

    it('should clear all filters when no matching filterId is found', () => {
      const appliedResultFilters = [
        { id: 'filter1', filterKey: 'key1', filterText: 'text1' },
        { id: 'filter2', filterKey: 'key2', filterText: 'text2' },
      ];
      const filterId = 'nonExistentFilter';

      component.appliedResultFilters = appliedResultFilters;

      spyOn(filterValuesService, 'clearFilter');
      component.clearFilter(filterId);

      expect(filterValuesService.clearFilter).toHaveBeenCalledWith(component.dxGrid);
    });
  });

  describe('filterChangedEvent', () => {
    let filterValuesService: FilterValuesService;
    let dxGridSpy;

    beforeEach(() => {
      filterValuesService = TestBed.inject(FilterValuesService);
      dxGridSpy = jasmine.createSpyObj('dxDataGridComponent', ['setHost']);
      dxGridSpy.instance = {
        columnOption: () => {},
        refresh: () => {},
        clearFilter: () => {},
        getVisibleColumns: () => {},
        getDataSource: () => ({
          store: () => ({
            load: () => Promise.resolve([]),
          }),
        }),
      };
    });

    it('should set appliedResultFilters correctly', () => {
      const filterMap = new Map<string, string[]>();
      filterMap.set('key1', ['value1', 'value2']);
      filterMap.set('key2', ['value3']);
      spyOn(filterValuesService, 'getFilterValues').and.returnValue(filterMap);
      component.filterChangedEvent(dxGridSpy);
      expect(component.appliedResultFilters).toEqual([
        { filterKey: 'key1', id: '0', filterText: 'value1' },
        { filterKey: 'key1', id: '1', filterText: 'value2' },
        { filterKey: 'key2', id: '2', filterText: 'value3' },
      ]);
    });

    it('should set appliedResultFilters correctly - empty array', () => {
      spyOn(filterValuesService, 'getFilterValues').and.returnValue(new Map<string, string[]>([]));
      component.filterChangedEvent(dxGridSpy);
      expect(component.appliedResultFilters).toEqual([]);
    });
  });
});
