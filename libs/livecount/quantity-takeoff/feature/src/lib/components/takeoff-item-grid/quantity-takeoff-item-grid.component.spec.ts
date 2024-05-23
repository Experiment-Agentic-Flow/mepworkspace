import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';

describe('TakeoffItemGridComponent', () => {
  let component: TakeoffItemGridComponent;
  let fixture: ComponentFixture<TakeoffItemGridComponent>;
  let actions$: Observable<any>;
  let dataSource: DataSource;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let stateService: StateService;
  let quantityTakeoffService: QuantityTakeoffService;
  let getDataSourceConfigurationSpy;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    getUpdatedItemType$: EMPTY,
    selectedRowItem$: of({
      id: '1',
      itemDescription: 'item',
      itemType: QuantityTakeoffItemType.other,
      estimateId: '1',
      origin: OriginType.manual,
    }),
    isTakeoffManagerLoaded$: EMPTY,
    isTakeoffItemDeleted$: EMPTY,
    getCurrentGridState$: EMPTY,
    isGridEdited$: EMPTY,
    resetIsTakeoffManagerLoaded: () => {},
    rowSelected: () => {
      return of(undefined);
    },
    deleteQuantityTakeoffItem: () => {
      return of(undefined);
    },
    setCurrentGridState: () => {},
    setGridEdited: () => {},
  });

  const columnDefinitionsStub = MockService(TakeoffItemGridColumnDefinition, {
    itemDescription: {},
    itemType: {},
    origin: {},
    documentName: {},
  });

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
  });

  const stateServiceStub = MockService(StateService, {
    selectedEstimateId$: EMPTY,
    userId$: EMPTY,
    isAnnotationGroupDeleted$: EMPTY,
    isAnnotationGroupDeletionFailed$: EMPTY,
    isApplicationSettingsGroupExists$: EMPTY,
    selectedView$: EMPTY,
    createdView$: EMPTY,
    isGridViewUpdated$: EMPTY,
    model3DProperties$: EMPTY,
    deleteAnnotationGroupsByQuantityTakeoffIds: (takeoffIds: string[]) => {},
    getAllMepGridViews: () => {},
    saveMepGridView: () => {},
    updateMepGridView: (viewSettingsGroupKey: string, view: any) => {},
    loadSelectedViewGridConfig: () => {},
    setIsGridUpdated: () => {},
  });

  const quantityTakeoffFacadeStub = MockService(QuantityTakeoffFacade, {
    quantityTakeoffCommitted$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QuantityTakeoffFacade, useFactory: () => quantityTakeoffFacadeStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    }).compileComponents();
  });

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    getDataSourceConfigurationSpy = spyOn(quantityTakeoffService, 'getDataSourceConfiguration').and.returnValue(
      new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [{ id: '1', itemDescription: 'item 1', itemType: 1, origin: OriginType.manual }],
        }),
      })
    );
    quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(QuantityTakeoffItemType.other);
    quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[{ id: '1' }]);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(undefined);
    stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('1');
    stateService.selectedView$ = of({ id: 'default', name: 'Default', isDefaultView: true });
    stateService.model3DProperties$ = of(['property1,prop', 'property2,prop']);
    const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
      dataField: 'itemDescription',
      name: 'itemDescription',
      caption: 'Item Description',
      allowEditing: true,
      allowSorting: true,
      cssClass: 'item-description-class',
      width: '30%',
    });

    takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
      dataField: 'itemType',
      name: 'itemType',
      caption: 'Item Type',
      allowSorting: true,
      cssClass: 'item-type-class',
      width: '30%',
    });

    takeoffItemGridColumnDefinition['origin'] = createColumnOptions({
      dataField: 'origin',
      name: 'origin',
      caption: 'Origin',
      allowSorting: true,
      width: '30%',
    });

    takeoffItemGridColumnDefinition['documentName'] = createColumnOptions({
      dataField: 'instanceId',
      name: 'documentName',
      dataType: 'string',
      filterOperations: ['contains'],
      allowFiltering: true,
    });

    fixture = TestBed.createComponent(TakeoffItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.mepGrid.dxGrid = <any>{
      instance: {
        instance: jasmine.createSpy('instance').and.returnValue({
          beginCustomLoading: jasmine.createSpy('beginCustomLoading'),
          endCustomLoading: jasmine.createSpy('endCustomLoading'),
        }),
        columnOption: jasmine.createSpy('columnOption').and.returnValue({
          columns: [
            {
              visibleIndex: 2,
              dataField: 'itemType',
              name: 'itemType',
              dataType: 'string',
              visible: true,
              fixed: true,
              visibleWidth: undefined,
            },
          ],
          filterValue: null,
          pageIndex: 0,
          pageSize: 50,
          searchText: '',
        } as any),
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        refresh: jasmine.createSpy('refresh'),
        on: jasmine.createSpy('on'),
        repaint: jasmine.createSpy('repaint'),
        state: jasmine.createSpy('state'),
        deleteColumn: jasmine.createSpy('deleteColumn'),
        getVisibleColumns: jasmine.createSpy('getVisibleColumns').and.returnValue([
          { name: 'itemDescription', caption: 'Item Description' },
          { name: 'itemType', caption: 'Item Type' },
          { name: 'propertyName,pset', caption: 'propertyName' },
        ]),
      },
      _setOption: jasmine.createSpy('_setOption'),
      dataSource: new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [],
        }),
      }),
    };
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: '1',
      },
    };

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(expectedRequestOptions);

    let row = { id: '1', itemDescription: 'item 1', itemType: 1, origin: OriginType.manual };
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
      createComponent();
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          hoverStateEnabled: true,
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
          stateStoring: jasmine.objectContaining({
            type: 'custom',
            enabled: true,
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          allowSorting: true,
          cssClass: 'item-description-class',
          width: '30%',
          caption: 'Item Description',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowSorting: true,
          cssClass: 'item-type-class',
          width: '30%',
          caption: 'Item Type',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowSorting: true,
          width: '30%',
          caption: 'Origin',
        })
      );
      expect(component.gridOptions.columns[3]).toEqual(
        jasmine.objectContaining({
          dataField: 'instanceId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: true,
        })
      );
    });
  });

  describe('loadCellLookupData', () => {
    it('should return item types if the cell column data field is item type', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
        name: 'itemType',
      });

      createComponent();
      fixture.detectChanges();

      const cell = { column: { dataField: 'itemType' } };
      expect(component.loadCellLookupData(cell)).toEqual(component.itemTypes);
    });
  });

  describe('highlightText', () => {
    it('should hightlihgt the grid item cell value if it is expanded ', () => {
      createComponent();
      fixture.detectChanges();

      component.quantityTakeoffItemExpandedList = [{ id: '1', isExpanded: true }];
      let cell = { data: { id: '1' } };
      expect(component.highlightText(cell)).toEqual(true);

      component.quantityTakeoffItemExpandedList = [{ id: '1', isExpanded: false }];
      cell = { data: { id: '1' } };
      expect(component.highlightText(cell)).toEqual(false);
    });
  });

  describe('takeoffQuantityCellLookupData() ', () => {
    it('should set the cell as read only or not based on the item type ', () => {
      let cellData = {
        column: {
          dataField: 'count',
          name: 'count',
        },
        row: {
          data: { itemType: 'window' },
        },
        data: {
          count: { value: 12, annotationId: '12-34' },
        },
      };

      const columnDefinitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      columnDefinitions.getDefaultColumnDefinitions('count', 'Count');

      const fixture = TestBed.createComponent(TakeoffItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let result = component.takeoffQuantityCellLookupData(cellData);

      expect(result).toEqual({ isReadOnly: true, showAnnotationIcon: true });

      cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        row: {
          data: { itemType: 'window' },
        },
        data: {
          count: { value: 12, annotationId: '12-34' },
        },
      };
      result = component.takeoffQuantityCellLookupData(cellData);
      expect(result).toEqual({ isReadOnly: false, showAnnotationIcon: false });
    });
  });

  describe('onGridRowSelectionChange', () => {
    it('should updated the selected row data on change', () => {
      createComponent();
      fixture.detectChanges();

      let facade = TestBed.inject(QuantityTakeoffManagerFacade);
      let spy = spyOn(facade, 'rowSelected');
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };
      component.gridOptions.onSelectionChanged({ selectedRowsData: row } as any);

      expect(spy).toHaveBeenCalledWith(row);
    });
  });

  it('should SET UP Takeoff manager columns when new Item add', () => {
    createComponent();
    fixture.detectChanges();

    component.gridOptions.columns = [
      {
        dataField: 'itemDescription',
        name: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      },
      {
        dataField: 'count',
        name: 'count',
        caption: 'count',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
        visible: false,
      },
      {
        dataField: 'origin',
        caption: 'Origin',
        allowSorting: true,
        width: '30%',
      },
    ];

    let row1 = { id: '1', itemDescription: 'item', itemType: 'window', origin: OriginType.manual, estimateId: '1' };
    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row1],
      }),
    });
    dataSource.load();
    component.takeoffItems = dataSource;

    component.selectedRow = row1;

    component.setUpColumnsByRowsItemType();

    expect(component.gridOptions.columns.length).toEqual(3);
    expect(component.gridOptions.columns[1].visible).toBeTruthy();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledTimes(12);
  });

  it('should SET UP Takeoff manager columns when group row is expanded', () => {
    createComponent();
    fixture.detectChanges();
    component.gridOptions.columns = [
      {
        dataField: 'itemDescription',
        name: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      },
      {
        dataField: 'count',
        name: 'count',
        caption: 'count',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
        visible: true,
      },
      {
        dataField: 'origin',
        caption: 'Origin',
        allowSorting: true,
        width: '30%',
      },
    ];

    component.itemTypes = [
      { id: 'other', name: 'Other' },
      { id: 'window', name: 'Window' },
    ];

    let row1 = { id: '1', itemDescription: 'item', itemType: 'window', origin: OriginType.manual, estimateId: '1' };
    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row1],
      }),
    });
    dataSource.load();
    component.takeoffItems = dataSource;

    component.selectedRow = row1;
    component.selectedView = {
      id: 'default',
      name: 'Default',
      gridConfig: {
        columns: [
          {
            visibleIndex: 2,
            dataField: 'itemDescription',
            name: 'itemDescription',
            dataType: 'string',
            visible: true,
            fixed: true,
          },
        ],
      },
      hiddenColumnsInfo: ['count'],
    };
    component.setUpColumnsByRowsItemType();
    expect(component.gridOptions.columns.length).toEqual(3);
    expect(component.gridOptions.columns[1].visible).toBeTruthy();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledTimes(12);
  });

  describe('itemClicked', () => {
    it('should emit when add takeoff button clicked', () => {
      createComponent();
      fixture.detectChanges();

      let spy = spyOn(component.addTakeoff, 'emit');
      let selectedTakeoffIdSpy = spyOn(component.selectedTakeoffId, 'emit');

      component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffButton').itemClicked({});
      expect(spy).toHaveBeenCalled();
      expect(selectedTakeoffIdSpy).toHaveBeenCalled();
    });
  });

  it('should set up columns by rows item type when takeoff manager is loaded', () => {
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);

    const resetIsTakeoffManagerLoadedSpy = spyOn(quantityTakeoffManagerFacade, 'resetIsTakeoffManagerLoaded');
    createComponent();
    fixture.detectChanges();
    component.selectedView = { id: 'default', name: 'Default' };

    let setUpColumnsByRowsItemTypeSpy = spyOn(component, 'setUpColumnsByRowsItemType');
    component.ngOnInit();
    expect(setUpColumnsByRowsItemTypeSpy).toHaveBeenCalled();
    expect(resetIsTakeoffManagerLoadedSpy).toHaveBeenCalled();
    expect(component.hasAnnotation).toBeFalsy();
    expect(component.isGridLoaded).toBeTruthy();
    expect(component.visibleColumnsList.length).toEqual(3);
  });

  it('should select the row item when the store is updated', () => {
    const rows = [{ id: '1' }];
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>rows);
    createComponent();

    fixture.detectChanges();

    expect(component.selectedRow).toEqual(<any>rows[0]);
  });

  describe('No Data Text', () => {
    it('should replace the default no data text with a customized message when filters are applied to ANY column', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy
        .withArgs('quantityTakeoffFeature.takeoffManager.noDataClearFiltersText')
        .and.returnValue('noDataClearFiltersText');
      translateSpy.and.callThrough();
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 0;
          },
        },
      };

      createComponent();
      fixture.detectChanges();

      const optionChangedArgs = <any>{
        fullName: 'columns[13].filterValue',
        value: 100,
      };

      component.currentGridStateInfo = {
        columns: [
          {
            visibleIndex: 2,
            dataField: 'itemType',
            name: 'itemType',
            dataType: 'string',
            visible: true,
            fixed: true,
            visibleWidth: '16',
          },
        ],
        filterValue: null,
        pageIndex: 0,
        pageSize: 50,
        searchText: '',
      } as any;
      component.mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      component.mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataClearFiltersText');
    }));
  });
  describe('deleteSelectedRow', () => {
    it('should call deleteLineItem if row has been selected', () => {
      createComponent();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
          columnOption: jasmine.createSpy('columnOption'),
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      let row1 = {
        id: '123456',
        itemDescription: 'desc',
        itemType: QuantityTakeoffItemType.window,
        estimateId: 'estId',
        origin: OriginType.manual,
      };
      component.selectedRow = row1;
      dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [row1],
        }),
      });
      dataSource.load();
      component.takeoffItems = dataSource;
      component.gridOptions.columns = [];
      const takeoffManagerFacade: QuantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      takeoffManagerFacade.isTakeoffItemDeleted$ = of(true);
      const deleteLineItemSpy = spyOn(takeoffManagerFacade, 'deleteQuantityTakeoffItem');
      fixture.detectChanges();
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
      item.itemClicked(undefined);
      fixture.detectChanges();
      expect(deleteLineItemSpy).toHaveBeenCalledWith('123456');
    });
  });

  describe('deleteButton', () => {
    it('should be disabled if no rows are selected', () => {
      createComponent();

      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeTruthy();
    });

    it('should enable if grid row selected', () => {
      createComponent();

      let row1 = {
        id: '123456',
        itemDescription: 'desc',
        itemType: QuantityTakeoffItemType.window,
        estimateId: 'estId',
        origin: OriginType.manual,
      };
      component.selectedRow = row1;
      dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [row1],
        }),
      });
      dataSource.load();
      component.takeoffItems = dataSource;
      fixture.detectChanges();

      let buttonIsDisabled = true;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeFalsy();
    });
  });

  it('should delete annotation group when deleted takeoff item has annotation', () => {
    createComponent();
    stateService.selectedEstimateId$ = of(null);
    const deleteAnnotationGroupSpy = spyOn(stateService, 'deleteAnnotationGroupsByQuantityTakeoffIds');

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
    };
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[row]);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;

    component.ngOnInit();

    expect(component.hasAnnotation).toBeTruthy();
    expect(deleteAnnotationGroupSpy).toHaveBeenCalledWith(['1']);
  });

  it('should delete annotation group and show success toast when deleted takeoff item has no annotation', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const successSpy = spyOn(toastService, 'success');

    stateService.selectedEstimateId$ = of(null);
    const deleteAnnotationGroupSpy = spyOn(stateService, 'deleteAnnotationGroupsByQuantityTakeoffIds');

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      origin: OriginType.manual,
      count: { value: 1, annotationId: '1234' },
    };
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[]);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;

    component.ngOnInit();

    expect(component.hasAnnotation).toBeFalsy();
    expect(deleteAnnotationGroupSpy).not.toHaveBeenCalled();
    expect(successSpy).toHaveBeenCalledWith(
      translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
    );
  });

  it('should show success toast when annotation group deleted successfully', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const successSpy = spyOn(toastService, 'success');

    stateService.selectedEstimateId$ = of(null);

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      origin: OriginType.manual,
      count: { value: 1, annotationId: '1234' },
    };
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[row]);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;

    stateService.isAnnotationGroupDeleted$ = of(true);
    component.ngOnInit();

    expect(successSpy).toHaveBeenCalledWith(
      translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
    );
  });

  it('should show error toast when annotation group deletion has failed', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const errorSpy = spyOn(toastService, 'error');

    stateService.selectedEstimateId$ = of(null);

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      origin: OriginType.manual,
      count: { value: 1, annotationId: '1234' },
    };
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[row]);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;

    stateService.isAnnotationGroupDeletionFailed$ = of(true);
    component.ngOnInit();

    expect(errorSpy).toHaveBeenCalledWith(
      translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed')
    );
  });

  it('should assign selected view from state service and set current grid state', () => {
    createComponent();
    const view: View = {
      id: 'view-id',
      name: 'view-name',
      gridConfig: {
        columns: [
          {
            visibleIndex: 1,
            dataField: 'itemDescription',
            name: 'itemDescription',
            dataType: 'string',
            visible: true,
            fixed: true,
          },
        ],
      },
    };
    stateService.selectedView$ = of(view);
    const setCurrentGridStateSpy = spyOn(quantityTakeoffManagerFacade, 'setCurrentGridState');
    let spy = spyOn(component.viewHiddenColumnInfo, 'emit');
    component.ngOnInit();
    expect(component.selectedView).toBe(view);
    expect(setCurrentGridStateSpy).toHaveBeenCalledWith(view.gridConfig);
    expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: undefined });
  });

  it('should assign created view from state service', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const successSpy = spyOn(toastService, 'success');

    const view: View = { id: 'view-id', name: 'view-name' };
    stateService.createdView$ = of(view);

    component.ngOnInit();

    expect(successSpy).toHaveBeenCalledWith(
      translocoService.translate('quantityTakeoffFeature.views.viewSavedSuccessfully')
    );
  });

  it('should show toastbar on update success based on the flag from state service', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const successSpy = spyOn(toastService, 'success');

    const view = { id: 'view-id', name: 'view-name', isDefaultView: false };
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isGridViewUpdated$ = of(true);
    stateService.selectedView$ = of(view);
    const setIsGridUpdatedSpy = spyOn(stateService, 'setIsGridUpdated');
    component.ngOnInit();

    expect(successSpy).toHaveBeenCalledWith(
      translocoService.translate('quantityTakeoffFeature.views.viewUpdatedSuccessfully')
    );
    expect(setIsGridUpdatedSpy).toHaveBeenCalledWith(false);
  });

  it('On Cell click it should select the annotation that is linked', () => {
    createComponent();
    let emitterSpy = spyOn(component.selectedTakeoffId, 'emit');

    component.onCellClick({
      column: { name: 'count' },
      data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
    } as any);
    expect(emitterSpy).toHaveBeenCalledWith('1');
  });

  it('should get Application Settings Group if exists', () => {
    createComponent();
    stateService.isApplicationSettingsGroupExists$ = of(true);
    let getAllMepGridViewsSpy = spyOn(stateService, 'getAllMepGridViews');

    component.ngOnInit();
    expect(getAllMepGridViewsSpy).toHaveBeenCalled();
  });

  it('should save mep grid views if there is no app setting views', () => {
    createComponent();
    stateService.isApplicationSettingsGroupExists$ = of(false);
    component.defaultView = { id: 'default', name: 'Default' } as View;
    let saveMepGridViewSpy = spyOn(stateService, 'saveMepGridView');

    component.ngOnInit();
    expect(saveMepGridViewSpy).toHaveBeenCalled();
  });

  it('should set isGridEdited flag accordingly on facade flag change', () => {
    createComponent();
    fixture.detectChanges();

    quantityTakeoffManagerFacade.isGridEdited$ = of(true);
    component.ngOnInit();
    expect(component.isGridEdited).toBeTruthy();

    quantityTakeoffManagerFacade.isGridEdited$ = of(false);
    component.ngOnInit();
    expect(component.isGridEdited).toBeFalsy();
  });

  it('should set the current grid state on custom view save', () => {
    createComponent();
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    let updateMepGridViewServiceSpy = spyOn(stateService, 'updateMepGridView');

    const view: View = { id: 'view-id', name: 'view-name' };
    component.defaultView = view;
    component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: {} };

    const takeoffManagerFacade: QuantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    const setCurrentGridStateSpy = spyOn(takeoffManagerFacade, 'setCurrentGridState');
    const gridState = {
      columns: [
        {
          visibleIndex: 2,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          visible: true,
          fixed: true,
          visibleWidth: undefined,
        },
      ],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;

    const expectedGridState = {
      columns: [
        {
          visibleIndex: 2,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          visible: true,
          fixed: true,
          visibleWidth: undefined,
        },
      ],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;

    mepGrid.gridOptions.stateStoring.customSave(gridState);
    expect(updateMepGridViewServiceSpy).toHaveBeenCalledWith(view.id, 'Value', {
      gridConfig: expectedGridState,
      isDefaultView: true,
    });
    expect(setCurrentGridStateSpy).toHaveBeenCalledWith(expectedGridState);
    expect(component.currentGridStateInfo).toEqual(expectedGridState);
  });

  describe('on Editing Grid ', () => {
    it('should not show edited tag on unwanted mouse and edit events', () => {
      createComponent();
      fixture.detectChanges();

      expect(component.isGridLoaded).toBeTruthy();
      expect(component.isGridEdited).toBeFalsy();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      let optionChangedArgs = <any>{
        fullName: 'hoveredElement',
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      expect(component.isGridEdited).toBeFalsy();

      optionChangedArgs = <any>{
        fullName: 'paging.pageIndex',
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      expect(component.isGridEdited).toBeFalsy();
    });

    it('should show edited tag on column width change', () => {
      createComponent();
      fixture.detectChanges();

      expect(component.isGridLoaded).toBeTruthy();
      expect(component.isGridEdited).toBeFalsy();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      let optionChangedArgs = <any>{
        fullName: 'columns[0].width',
        value: 100,
        previousValue: 10,
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      expect(component.isGridEdited).toBeTruthy();
    });

    it('should show edited tag on column index change', () => {
      createComponent();
      fixture.detectChanges();

      expect(component.isGridLoaded).toBeTruthy();
      expect(component.isGridEdited).toBeFalsy();
      component.visibleColumnsList = [];

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      let optionChangedArgs = <any>{
        fullName: 'columns[0].visibleIndex',
        value: 120,
        previousValue: 10,
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      expect(component.isGridEdited).toBeTruthy();
      expect(component.visibleColumnsList.length).toEqual(3);
    });

    it('should show edited tag on sort order change', () => {
      createComponent();
      fixture.detectChanges();

      expect(component.isGridLoaded).toBeTruthy();
      expect(component.isGridEdited).toBeFalsy();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      let optionChangedArgs = <any>{
        fullName: 'columns[0].sortOrder',
        value: 100,
        previousValue: 10,
      };
      mepGrid.gridOptions.onOptionChanged(optionChangedArgs);
      expect(component.isGridEdited).toBeTruthy();
    });
  });

  it('should save the current grid state on save changes', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.isGridLoaded).toBeTruthy();
    expect(component.isGridEdited).toBeFalsy();

    component.isGridEdited = true;
    component.currentGridStateInfo = { columns: [] };
    component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };

    let updateMepGridViewServiceSpy = spyOn(stateService, 'updateMepGridView');
    const takeoffManagerFacade: QuantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    const setGridEditedSpy = spyOn(takeoffManagerFacade, 'setGridEdited');
    component.hiddenColumnsList = [{ id: 'origin', text: 'Origin' }];

    component.saveCurrentGridState();
    expect(updateMepGridViewServiceSpy).toHaveBeenCalledWith(component.selectedView.id, 'Value', {
      gridConfig: { columns: [] },
      hiddenColumnsInfo: ['origin'],
    });
    expect(setGridEditedSpy).toHaveBeenCalledWith(false);
  });

  describe('Column Options', () => {
    it('should have column options on toolbar items', () => {
      createComponent();

      expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();
    });

    it('should apply the hidden and visible columns settings on Apply changes', () => {
      createComponent();
      expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();

      const setGridEditedSpy = spyOn(takeoffManagerFacade, 'setGridEdited');
      component.hiddenColumnsList = undefined;
      component.onApplyChanges({ visibleList: [{ id: 'itemDescription', text: 'Item Description' }] });

      expect(setGridEditedSpy).not.toHaveBeenCalledWith(true);
    });

    it('should apply the visible columns settings for 3D Model properties on Apply changes', () => {
      createComponent();
      expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();

      component.hiddenColumnsList = undefined;
      component.onApplyChanges({
        visibleList: [
          { id: 'itemDescription', text: 'Item Description' },
          { id: 'propertyName,pset', text: 'propertyName,pset' },
        ],
      });

      expect(component.updatedVisibleColumnsList).toEqual([
        { id: 'itemDescription', text: 'Item Description' },
        { id: 'propertyName,pset', text: 'propertyName,pset' },
      ]);
      expect(component.isColumnOptionsChangesPending).toBeTruthy();
    });

    it('should apply the hidden columns settings for 3D Model properties on Apply changes', () => {
      createComponent();
      expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();

      component.mepGrid.dxGrid = <any>{
        instance: {
          columnOption: jasmine.createSpy('columnOption'),
          getVisibleColumns: jasmine.createSpy('getVisibleColumns').and.returnValue([
            { name: 'itemDescription', caption: 'Item Description' },
            { name: 'itemType', caption: 'Item Type' },
            { name: 'propertyName,pset', caption: 'propertyName' },
          ]),
          repaint: jasmine.createSpy('repaint'),
        },
      };
      spyOn(component, 'getCurrentApplicableVisibleColumns').and.returnValue([
        { name: 'itemDescription', caption: 'Item Description' },
        { name: 'propertyName,pset', caption: 'propertyName,pset' },
      ]);

      component.hiddenColumnsList = [{ id: 'propertyName,pset', text: 'propertyName,pset' }];
      component.onApplyChanges({
        visibleList: [{ id: 'itemDescription', text: 'Item Description' }],
      });

      // expect(component.updatedVisibleColumnsList).toEqual([{ id: 'itemDescription', text: 'Item Description' }]);
      expect(component.isColumnOptionsChangesPending).toBeTruthy();
    });

    it('should set up column options changes when takeoff manager is loaded with the data', () => {
      let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);

      createComponent();
      fixture.detectChanges();
      let spy = spyOn(component.viewHiddenColumnInfo, 'emit');
      spyOn(component, 'getCurrentApplicableVisibleColumns').and.returnValue([
        { name: 'itemDescription', caption: 'Item Description' },
        { name: 'propertyName,pset', caption: 'propertyName,pset' },
      ]);
      component.selectedView = { id: 'default', name: 'Default' };
      component.isColumnOptionsChangesPending = true;

      component.updatedVisibleColumnsList = [
        { id: 'itemDescription', text: 'Item Description' },
        { id: 'Family_type,pset', text: 'Family_type,pset' },
      ];
      const setGridEditedSpy = spyOn(takeoffManagerFacade, 'setGridEdited');

      component.ngOnInit();

      expect(setGridEditedSpy).toHaveBeenCalledWith(true);
      expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: undefined });
      expect(component.isColumnOptionsChangesPending).toBeFalsy();
    });
  });

  it('should update the hidden and visible columns settings on panel close', () => {
    createComponent();
    expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();

    const getVisibleSpy = spyOn(component, 'getVisibleColumnsList');
    const getHiddenSpy = spyOn(component, 'getHiddenColumnsList');

    component.updateVisibleAndHiddenList();
    expect(getVisibleSpy).toHaveBeenCalled();
    expect(getHiddenSpy).toHaveBeenCalled();
  });

  it('should update the hidden column list in ascending order', () => {
    createComponent();
    expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();

    component.gridOptions.columns = [
      { name: 'itemDescription', caption: 'Item Description' },
      { name: 'itemType', caption: 'Item type' },
      { name: 'width', caption: 'width' },
      { name: 'count', caption: 'count' },
    ];

    component.visibleColumnsList = [
      { id: 'itemDescription', text: 'Item Description' },
      { id: 'itemType', text: 'Item type' },
    ];
    component.columnsToShow = ['width', 'count'];

    component.getHiddenColumnsList();
    expect(component.hiddenColumnsList).not.toEqual([
      { id: 'width', text: 'width' },
      { id: 'count', text: 'count' },
    ]);
    expect(component.hiddenColumnsList).toEqual([
      { id: 'count', text: 'count' },
      { id: 'documentName', text: 'documentName' },
      { id: 'origin', text: 'origin' },
      { id: 'property1,prop', text: 'property1,prop' },
      { id: 'property2,prop', text: 'property2,prop' },
      { id: 'width', text: 'width' },
    ]);
  });

  it('should add column configuration', () => {
    createComponent();
    component.mepGrid.dxGrid = <any>{
      instance: {
        addColumn: jasmine.createSpy('addColumn'),
      },
    };
    const columnNames = ['itemDescription', 'itemType'];
    component.addColumnConfiguration(columnNames);
    expect(component.mepGrid.dxGrid?.instance?.addColumn).toHaveBeenCalled();
  });
  it('should remove column configuration', () => {
    createComponent();
    const columnNames = ['itemDescription', 'itemType'];
    component.removeColumnConfiguration(columnNames);
    expect(component.mepGrid.dxGrid?.instance?.deleteColumn).toHaveBeenCalled();
  });

  describe('getCustomCellDisplayValue', () => {
    it('should return the translated value for the item type', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        value: 'window',
      };
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Window';
      };

      const result = component.getCustomCellDisplayValue(cellData);

      expect(result).toEqual('Window');
    });

    it('should not throw error, instead should return empty string, if the value for the item type n is undefined or numeric', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        value: 1,
      };

      const result = component.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('');
    });

    it('should return the document name', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'instanceId',
          name: 'itemType',
        },
        data: {
          instanceId: '1-1',
        },
      };
      stateService.getAllDocumentNames = () => {
        return [{ id: '1-1', name: 'Document 1' }];
      };
      const result = component.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Document 1');
    });

    it('should return the cell value if the column is not Item Type and Document Name', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'count',
          name: 'Count',
        },
        value: 1,
      };

      const result = component.getCustomCellDisplayValue(cellData);
      expect(result).toEqual(1);
    });
  });

  describe('onCellPrepared', () => {
    it('should get elements list if the item row is expanded', () => {
      createComponent();
      let event = {
        rowType: 'data',
        row: { isExpanded: true, data: { id: '1' } },
      };
      component.quantityTakeoffItemExpandedList = [];
      expect(component.quantityTakeoffItemExpandedList.length).toEqual(0);
      const expectedRequestOptions = {
        filterOptions: {
          estimateId: '1',
          parentId: '1',
        },
      };
      component.takeoffItems.items =()=>{return  [{ id: '1' }]};

      component.gridOptions.onCellPrepared(event as any);
      expect(component.quantityTakeoffItemExpandedList.length).toEqual(1);
      expect(component.quantityTakeoffItemExpandedList).toEqual([{ id: '1', isExpanded: true }]);
      expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(expectedRequestOptions);
      expect(component.mepGrid.dxGrid.instance.instance).toHaveBeenCalledTimes(2);
    });

    it('should get elements list if the item row is expanded and element list is not available', () => {
      createComponent();
      let event = {
        rowType: 'data',
        row: { isExpanded: true, data: { id: '1' } },
      };
      component.quantityTakeoffItemExpandedList = [{ id: '1', isExpanded: true }];
      component.isGetElementsCallTriggered = [{ id: '1', isCallTriggered: false }];

      expect(component.quantityTakeoffItemExpandedList.length).toEqual(1);
      const expectedRequestOptions = {
        filterOptions: {
          estimateId: '1',
          parentId: '1',
        },
      };
      component.takeoffItems.items =()=>{return  [{ id: '1' }]};

      component.gridOptions.onCellPrepared(event as any);
      expect(component.quantityTakeoffItemExpandedList.length).toEqual(1);
      expect(component.quantityTakeoffItemExpandedList).toEqual([{ id: '1', isExpanded: true }]);
      expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(expectedRequestOptions);
      expect(component.mepGrid.dxGrid.instance.instance).toHaveBeenCalledTimes(2);
    });

    it('should not get elements list if the item row is collapsed', () => {
      createComponent();
      let event = {
        rowType: 'data',
        row: { isExpanded: false, data: { id: '1' } },
      };
      component.quantityTakeoffItemExpandedList = [{ id: '1', isExpanded: true }];

      component.gridOptions.onCellPrepared(event as any);
      expect(component.quantityTakeoffItemExpandedList.length).toEqual(1);
      expect(component.quantityTakeoffItemExpandedList).toEqual([{ id: '1', isExpanded: false }]);
    });

    it('should not get elements list if the row contains it already', () => {
      createComponent();
      let event = {
        rowType: 'data',
        row: { isExpanded: true, data: { id: '1', elementsList: [{id: '12'}] } },
      };
      component.quantityTakeoffItemExpandedList = [{ id: '1', isExpanded: true }];
      expect(component.quantityTakeoffItemExpandedList.length).toEqual(1);

      component.gridOptions.onCellPrepared(event as any);
      expect(component.quantityTakeoffItemExpandedList).toEqual([{ id: '1', isExpanded: true }]);
    });
  });
});
