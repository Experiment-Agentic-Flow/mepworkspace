import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffItemGridComponent } from './takeoff-item-grid.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SimpleChange } from '@angular/core';
import { QuantityTakeoffManagerFacade, QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EMPTY, Observable, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ColumnNames, TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { By } from '@angular/platform-browser';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('TakeoffItemGridComponent', () => {
  let component: TakeoffItemGridComponent;
  let fixture: ComponentFixture<TakeoffItemGridComponent>;
  let actions$: Observable<any>;
  let dataSource: DataSource;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    getUpdatedItemType$: EMPTY,
    selectedRowItem$: of({ id: '1', itemDescription: 'item', itemType: 1, estimateId: '1' }),
    isTakeoffManagerLoaded$: EMPTY,
    clearItemTypeSelection: () => {
      return of(undefined);
    },
    itemTypeUpdated: () => {
      return EMPTY;
    },
    rowSelected: () => {
      return of(undefined);
    },
  });

  const columnDefinitionsStub = MockService(TakeoffItemGridColumnDefinition, {
    itemDescription: {},
    itemType: {},
  });

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: QuantityTakeoffManagerFacade, useFactor: () => takeoffManagerFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    }).compileComponents();
  }));

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffItemGridComponent);
    component = fixture.componentInstance;

    let row = { id: '1', itemDescription: 'item 1', itemType: 1 };
    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });

    component.takeoffItems = dataSource;
  }

  it('should create', () => {
    createComponent();
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
        allowSorting: false,
        cssClass: 'item-type-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          hoverStateEnabled: false,
          disabled: false,
          trimValues: true,
          columnResizingMode: 'widget',
          columnAutoWidth: true,
          wordWrapEnabled: true,
          allowColumnResizing: true,
          columnMinWidth: 16,
          editing: jasmine.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          allowSorting: false,
          cssClass: 'item-description-class',
          minWidth: 200,
          width: '30%',
          caption: 'Item Description',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowSorting: false,
          cssClass: 'item-type-class',
          minWidth: 200,
          width: '30%',
          caption: 'Item Type',
        })
      );

      expect(component.gridOptions.dataSource).toEqual(component.takeoffItems);
    });
  });

  describe('loadCellLookupData', () => {
    it('should return item types if the cell column data field is item type', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });

      createComponent();

      const cell = { column: { dataField: 'itemType' } };
      expect(component.loadCellLookupData(cell)).toEqual(component.itemTypes);
    });
  });

  describe('readOnlyCellLookupData() ', () => {
    it('should set the cell as read only or not bassed on the item type ', () => {
      const cellData = {
        column: {
          dataField: 'count',
          name: 'Count',
        },
        row: {
          data: { itemType: 1 },
        },
      };

      const columnDefinitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      columnDefinitions.getDefaultColumnDefinitions('count', 'Count');

      const fixture = TestBed.createComponent(TakeoffItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.readOnlyCellLookupData(cellData);

      expect(result).toEqual({ isReadOnly: false });
    });
  });

  describe('onEditorPreparing', () => {
    it('should cancel edit when takeoffquantity is not relevant', () => {
      const fixture = TestBed.createComponent(TakeoffItemGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'length',
        row: { data: { itemType: 'Manual' } },
        component: { cancelEditData() {} },
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should refresh grid whenever there is a change in takeoff Items list', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });
      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();
      expect(component.gridOptions).toBeDefined();

      const newItem = {
        id: '1',
        itemDescription: 'desc',
        itemType: 'cable',
      };
      component.mepGrid.dxGrid = <any>{
        instance: {
          columnOption: jasmine.createSpy('columnOption'),
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          refresh: jasmine.createSpy('refresh'),
        },
      };

      component.ngOnChanges({
        takeoffItems: new SimpleChange(undefined, newItem, true),
      });

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });
  });

  describe('onGridRowSelectionChange', () => {
    it('should updated the selected row data on change', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });

      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();

      let facade = TestBed.inject(QuantityTakeoffManagerFacade);
      let spy = spyOn(facade, 'rowSelected');
      let row = { id: '1', itemDescription: 'item', itemType: 1, estimateId: '1' };
      component.gridOptions.onSelectionChanged({ selectedRowsData: row } as any);

      expect(spy).toHaveBeenCalledWith(row);
    });
  });

  describe('setUpColumnsByRowsItemType', () => {
    it('should SET UP Takeoff manager columns when new Item add', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });

      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();

      const config = TestBed.inject(TakeoffItemGridConfig);
      let spy = spyOn(config, 'getValues').and.returnValue([ColumnNames.count]);
      component.gridOptions.columns = [
        {
          dataField: 'itemDescription',
          caption: 'Item Description',
          allowEditing: true,
          allowSorting: false,
          cssClass: 'item-description-class',
          minWidth: 200,
          width: '30%',
        },
        {
          dataField: 'count',
          caption: 'count',
          allowEditing: true,
          allowSorting: false,
          cssClass: 'item-description-class',
          minWidth: 200,
          width: '30%',
        },
      ];

      let row = { id: '1', itemDescription: 'item', itemType: QuantityTakeoffItemType.window, estimateId: '1' };
      component.selectedRow = row;
      component.mepGrid.dxGrid = <any>{
        instance: {
          columnOption: jasmine.createSpy('columnOption'),
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          refresh: jasmine.createSpy('refresh'),
        },
      };
      component.setTakeoffItem = { id: '2', itemDescription: 'item 1', itemType: QuantityTakeoffItemType.pipeFitting, estimateId: '1' };

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateTakeoffItemOnItemTypeChange', () => {
    it('should update Takeoff manager columns On ItemType Change', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });

      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();

      let spy = spyOn(component, 'setUpColumnsByRowsItemType');
      let row = { id: '1', itemDescription: 'item 1', itemType: 1, estimateId: '1' };
      component.selectedRow = row;

      component.setTakeoffItem = row;
      component.updateTakeoffItemOnItemTypeChange(1);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('itemClicked', () => {
    it('should emit when add takeoff button clicked', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });

      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();

      let spy = spyOn(component.addTakeoff, 'emit');
      component.gridOptions.toolbarOptions.items[0].itemClicked({});
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should set up columns by rows item type when takeoff manager is loaded', () => {
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);
    createComponent();

    let setUpColumnsByRowsItemTypeSpy = spyOn(component, 'setUpColumnsByRowsItemType');
    fixture.detectChanges();

    expect(setUpColumnsByRowsItemTypeSpy).toHaveBeenCalled();
  });

  it('should update takeoff item type when the store is updated', () => {
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(QuantityTakeoffItemType.manual);
    createComponent();

    let updateTakeoffItemOnItemTypeChangeSpy = spyOn(component, 'updateTakeoffItemOnItemTypeChange');
    fixture.detectChanges();

    expect(updateTakeoffItemOnItemTypeChangeSpy).toHaveBeenCalledWith(QuantityTakeoffItemType.manual);
  });

  it('should select the row item when the store is updated', () => {
    const rows = [{ id: '1' }];
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>rows);
    createComponent();

    fixture.detectChanges();

    expect(component.selectedRow).toBe(<any>rows[0]);
  });
});
