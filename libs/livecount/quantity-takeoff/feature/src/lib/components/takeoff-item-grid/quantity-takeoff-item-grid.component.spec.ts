import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { View, USER_SELECTED_VIEW } from '@hcworkspace/livecount/mep-grid-views/model';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  OriginType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPGridComponent,
  MEPTemplateDirective,
  createColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import ArrayStore from 'devextreme/data/array_store';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { UpdateItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('TakeoffItemGridComponent', () => {
  let component: TakeoffItemGridComponent;
  let fixture: ComponentFixture<TakeoffItemGridComponent>;
  let actions$: Observable<any>;
  let dataSource: DataSource;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let stateService: StateService;
  let quantityTakeoffService: QuantityTakeoffService;
  let getDataSourceConfigurationSpy;
  let mepDialogService: MepDialogService;
  let sessionStorageService: SessionStorageService;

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
    columnOptions$: EMPTY,
    quantityTakeoffIdsForDeletion$: EMPTY,
    resetIsTakeoffManagerLoaded: () => {},
    resetQuantityTakeoffIdsAndIsTakeoffItemDeleted: () => {},
    rowSelected: () => {
      return of(undefined);
    },
    deleteQuantityTakeoffItem: () => {
      return of(undefined);
    },
    setCurrentGridState: () => {},
    setGridEdited: () => {},
    isQuantityRestored$: EMPTY,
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

  let estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: 'US customary units (feet, inches)',
  } as Estimate);

  beforeEach(async () => {
    const sessionStorageSpy = jasmine.createSpyObj('SessionStorageService', ['get', 'set']);
    mepDialogService = MockService(MepDialogService);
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
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent), MockDirective(MEPTemplateDirective)],
      providers: [
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QuantityTakeoffFacade, useFactory: () => quantityTakeoffFacadeStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: SessionStorageService, useValue: sessionStorageSpy },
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
    const row = {
      id: 'parentId',
      itemDescription: 'Test 1',
      itemType: 'window',
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
    } as QuantityTakeoffItem;

    dataSource = new DataSource({
      store: new CustomStore({
        key: 'id',
        load: () => Promise.resolve([row]),
      }),
    });
    dataSource.load();

    let parentRow = {
      id: '1',
      itemDescription: 'item',
      itemType: 'window',
      origin: OriginType.manual,
      estimateId: '1',
    };
    let anotherDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [parentRow],
      }),
    });
    anotherDataSource.load();

    getDataSourceConfigurationSpy = spyOn(quantityTakeoffService, 'getDataSourceConfiguration').and.callFake(
      (reqOption) => {
        switch (reqOption.filterOptions.estimateId) {
          case '1':
            return dataSource;
          default:
            return anotherDataSource;
        }
      }
    );

    quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(QuantityTakeoffItemType.other);
    quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>{ id: '1' });
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(false);
    quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ = of(undefined);
    quantityTakeoffManagerFacade.columnOptions$ = of({
      defaultVisibleColumns: ['itemDescription', 'itemType', 'origin', 'documentName'],
      jobModelProperties: ['property (1),prop', 'property (2),prop'],
      itemTypes: [QuantityTakeoffItemType.window, QuantityTakeoffItemType.door, QuantityTakeoffItemType.other],
    });
    quantityTakeoffManagerFacade.isQuantityRestored$ = of(undefined);
    stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('1');
    stateService.selectedView$ = of({ id: 'default', name: 'Default', isDefaultView: true });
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
      dataField: 'jobModelId',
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
        deselectAll: jasmine.createSpy('deselectAll'),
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
        addColumn: jasmine.createSpy('addColumn'),
        closeEditCell: jasmine.createSpy('closeEditCell'),
      },
      _setOption: jasmine.createSpy('_setOption'),
      dataSource: dataSource,
    };
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: '1',
      },
    };

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(expectedRequestOptions);
    component.takeoffItems = dataSource;
    sessionStorageService = TestBed.inject(SessionStorageService) as jasmine.SpyObj<SessionStorageService>;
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
          columnResizingMode: 'widget',
          columnAutoWidth: false,
          wordWrapEnabled: true,
          allowColumnResizing: true,
          columnMinWidth: 16,
          editing: jasmine.objectContaining({
            mode: 'cell',
            trimValues: true,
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
          dataField: 'jobModelId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: true,
        })
      );
    });
  });

  describe('onGridRowSelectionChange', () => {
    it('should updated the selected row data on change', () => {
      createComponent();
      component.isRowSelected = true;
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
      component.gridOptions.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [row] } as any);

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

    let row1 = {
      id: '1',
      itemDescription: 'item',
      itemType: 'window',
      origin: OriginType.manual,
      jobModelId: '1',
      estimateId: '1',
    };
    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row1],
      }),
    });
    dataSource.load();
    component.takeoffItems = dataSource;

    component.selectedRow = row1;
    component.setUpColumns();

    expect(component.gridOptions.columns.length).toEqual(3);
    expect(component.gridOptions.columns[1].visible).toBeFalse();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledTimes(4); //based on column options default visible columns
  });

  it('should set up columns correctly based on view config', () => {
    createComponent();
    fixture.detectChanges();
    const visibleColumns = ['column1', 'column2', 'column3'];
    component.gridOptions = { columns: visibleColumns.map((name) => ({ name })) };
    component.selectedView = {
      id: 'default',
      name: 'Default',
      gridConfig: { columns: ['column1', 'column2', 'column3'] },
    };
    component.setUpColumns();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledTimes(3);
    expect(component.mepGrid.dxGrid.instance.getVisibleColumns().length).toEqual(3);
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
    component.setUpColumns();
    expect(component.gridOptions.columns.length).toEqual(3);
    expect(component.gridOptions.columns[1].visible).toBeFalse();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledTimes(4); //based on number of default visible columns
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

  it('should set up columns by job item type when takeoff manager is loaded for the first time', () => {
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);

    const resetIsTakeoffManagerLoadedSpy = spyOn(quantityTakeoffManagerFacade, 'resetIsTakeoffManagerLoaded');
    createComponent();
    fixture.detectChanges();
    component.selectedView = { id: 'default', name: 'Default' };

    let setUpColumnsSpy = spyOn(component, 'setUpColumns');
    component.ngOnInit();
    expect(setUpColumnsSpy).toHaveBeenCalled();
    expect(resetIsTakeoffManagerLoadedSpy).toHaveBeenCalled();
    expect(component.hasQuantityTakeoffIds).toBeFalsy();
    expect(component.isGridLoaded).toBeTruthy();
    expect(component.visibleColumnsList.length).toEqual(3);
  });

  it('should set up columns by job item type when the view is default view and isColumnOptionsLoaded is true', () => {
    createComponent();
    component.areColumnOptionsLoaded = true;
    fixture.detectChanges();
    let setUpColumnsSpy = spyOn(component, 'setUpColumns');
    component.initializeOnTakeoffManagerLoaded();
    expect(setUpColumnsSpy).toHaveBeenCalled();
  });

  it('should set up columns by job item type when the view is default view and isGridLoaded is false', () => {
    createComponent();
    component.areColumnOptionsLoaded = false;
    component.isGridLoaded = false;
    fixture.detectChanges();
    let setUpColumnsSpy = spyOn(component, 'setUpColumns');
    component.initializeOnTakeoffManagerLoaded();
    expect(setUpColumnsSpy).toHaveBeenCalled();
  });

  it('should not set up columns by job item type when the view is not a default view and isColumnOptionsLoaded is not set to true', () => {
    createComponent();
    component.selectedView = { id: 'default', name: 'sample', isDefaultView: false };
    fixture.detectChanges();
    let setUpColumnsSpy = spyOn(component, 'setUpColumns');
    component.initializeOnTakeoffManagerLoaded();
    expect(setUpColumnsSpy).toHaveBeenCalledTimes(0);
  });

  it('should select the row item when the store is updated', () => {
    const row = { id: '1' };
    let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
    createComponent();

    fixture.detectChanges();

    expect(component.selectedRow).toEqual(<any>row);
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
          getScrollable() {
            return {
              on() {
                return;
              },
            };
          },
        },
      };

      createComponent();
      quantityTakeoffManagerFacade.isQuantityRestored$ = of(undefined);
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
    let row1 = {
      id: '123456',
      itemDescription: 'desc',
      itemType: QuantityTakeoffItemType.window,
      estimateId: 'estId',
      origin: OriginType.manual,
      properties: [],
    };
    let deleteTakeoffItemDialog = {
      isCloseDisabled: false,
      dialogHeight: 'auto',
      dialogMinHeight: '120px',
      dialogWidth: '316px',
      title: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffHeader',
      primaryButtonText: 'quantityTakeoffFeature.deleteTakeoff.delete',
      secondaryButtonText: 'quantityTakeoffFeature.cancel',
      useInnerHTML: true,
    };
    it('should call deleteLineItem if row has been selected', () => {
      createComponent();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
          columnOption: jasmine.createSpy('columnOption'),
        },
      };
      component.gridOptions.onSelectionChanged(<any>{
        currentDeselectedRowKeys: [],
        selectedRowsData: [{ id: '123456' }],
      });
      row1['parentId'] = null;
      deleteTakeoffItemDialog['message'] = 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffMessage';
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
      const dialogServiceSpy = spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      const deleteTakeoffItemSpy = spyOn(takeoffManagerFacade, 'deleteQuantityTakeoffItem');
      fixture.detectChanges();
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(dialogServiceSpy).toHaveBeenCalledWith(deleteTakeoffItemDialog);
      expect(deleteTakeoffItemSpy).toHaveBeenCalledWith(row1.id);
    });
    it('should delete the takeoff element when it is selected', () => {
      row1['parentId'] = 'parentId';
      deleteTakeoffItemDialog['message'] = 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffElementMessage';
      createComponent();
      const takeoffManagerFacade: QuantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      const deleteTakeoffElementSpy = spyOn(takeoffManagerFacade, 'deleteQuantityTakeoffItem');
      const dialogServiceSpy = spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      component.selectedRow = row1;

      component.deleteTakeoffItem();

      expect(deleteTakeoffElementSpy).toHaveBeenCalledWith(row1.id);
      expect(dialogServiceSpy).toHaveBeenCalledWith(deleteTakeoffItemDialog);
    });
  });

  describe('deleteButton', () => {
    it('should be disabled if no rows are selected', () => {
      createComponent();
      component.isRowSelected = true;
      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ currentDeselectedRowKeys: [], selectedRowsData: [] });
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
      component.gridOptions.onSelectionChanged(<any>{ currentDeselectedRowKeys: [], selectedRowsData: [{}] });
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
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);
    quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ = of(['item1', 'item2']);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;

    component.ngOnInit();

    expect(component.hasQuantityTakeoffIds).toBeTruthy();
    expect(deleteAnnotationGroupSpy).toHaveBeenCalledWith(['item1', 'item2']);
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
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>{});
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);
    quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ = of([]);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;

    component.ngOnInit();

    expect(component.hasQuantityTakeoffIds).toBeFalsy();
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
    const resetAnnotationIdsAndIsTakeoffItemDeletedSpy = spyOn(quantityTakeoffManagerFacade, 'resetQuantityTakeoffIdsAndIsTakeoffItemDeleted');
    quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ = of(['item1', 'item2']);

    stateService.selectedEstimateId$ = of(null);

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      origin: OriginType.manual,
      count: { value: 1, annotationId: '1234' },
    };
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;
    stateService.isAnnotationGroupDeleted$ = of(true);
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);

    component.ngOnInit();
    expect(resetAnnotationIdsAndIsTakeoffItemDeletedSpy).toHaveBeenCalled();
    expect(successSpy).toHaveBeenCalledWith(
      translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
    );
  });

  it('should show error toast when annotation group deletion has failed', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const errorSpy = spyOn(toastService, 'error');
    const resetQuantityTakeoffIdsAndIsTakeoffItemDeletedSpy = spyOn(quantityTakeoffManagerFacade, 'resetQuantityTakeoffIdsAndIsTakeoffItemDeleted');


    stateService.selectedEstimateId$ = of(null);

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      origin: OriginType.manual,
      count: { value: 1, annotationId: '1234' },
    };
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
    stateService.isAnnotationGroupDeletionFailed$ = of(true);
    quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ = of(['item1', 'item2']);

    dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [row],
      }),
    });
    component.takeoffItems = dataSource;
    quantityTakeoffManagerFacade.isTakeoffItemDeleted$ = of(true);
    component.ngOnInit();
    expect(resetQuantityTakeoffIdsAndIsTakeoffItemDeletedSpy).toHaveBeenCalled();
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
    expect(sessionStorageService.set).toHaveBeenCalledWith(USER_SELECTED_VIEW, 'view-name');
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

  it('On Cell click it should emit clearSelectedAnnotation, if the select filed does not have annotation linked', () => {
    createComponent();
    let emitterSpy = spyOn(component.selectedTakeoffId, 'emit');
    let gridConfig = TestBed.inject(TakeoffItemGridConfig);

    component.onCellClick({
      column: { name: 'width' },
      data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
    } as any);
    expect(emitterSpy).toHaveBeenCalledWith(gridConfig.clearSelectedAnnotation);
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

  it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined on state storing customSave', () => {
    createComponent();
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    (component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).and.returnValue({ visibleWidth: undefined });

    component.defaultView = { id: 'default', name: 'default' };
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
        },
      ],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;

    mepGrid.gridOptions.stateStoring.customSave(gridState);
    expect(setCurrentGridStateSpy).toHaveBeenCalledWith(gridState);
  });

  it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined on state storing customSave', () => {
    createComponent();
    fixture.detectChanges();
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    (component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).and.returnValue({ visibleWidth: 300 });
    component.defaultView = { id: 'default', name: 'default' };
    component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: {} };
    const takeoffManagerFacade: QuantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    const setCurrentGridStateSpy = spyOn(takeoffManagerFacade, 'setCurrentGridState');

    const columnState = {
      visibleIndex: 2,
      dataField: 'itemType',
      name: 'itemType',
      dataType: 'string',
      visible: true,
      fixed: true,
    };
    const gridState = {
      columns: [columnState],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;
    mepGrid.gridOptions.stateStoring.customSave(gridState);

    const expectedGridState = {
      ...gridState,
      columns: [{ ...columnState, visibleWidth: 300 }],
    };
    expect(setCurrentGridStateSpy).toHaveBeenCalledWith(expectedGridState);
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

    it('should apply the visible columns settings order for 3D Model properties on Apply changes', () => {
      createComponent();
      expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();

      component.hiddenColumnsList = undefined;
      spyOn(component, 'getCurrentApplicableVisibleColumns').and.returnValue([
        { name: 'itemDescription', caption: 'Item Description' },
        { name: 'propertyName,pset', caption: 'propertyName,pset' },
      ]);
      component.onApplyChanges({
        visibleList: [
          { id: 'propertyName,pset', text: 'propertyName,pset' },
          { id: 'itemDescription', text: 'Item Description' },
        ],
      });

      expect(component.updatedVisibleColumnsList).toEqual([
        { id: 'propertyName,pset', text: 'propertyName,pset' },
        { id: 'itemDescription', text: 'Item Description' },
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
      expect(component.mepGrid.dxGrid.instance.addColumn).toHaveBeenCalledTimes(1);
    });
  });

  it('should update the hidden and visible columns settings on panel close', () => {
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

    let gridConfig = TestBed.inject(TakeoffItemGridConfig);
    gridConfig.columnsToShow = ['width', 'count'];

    component.updateVisibleAndHiddenList();
    expect(component.visibleColumnsList.length).toBeGreaterThan(0);
    expect(component.hiddenColumnsList).not.toEqual([
      { id: 'width', text: 'width' },
      { id: 'count', text: 'count' },
    ]);
    expect(component.hiddenColumnsList).toEqual([
      { id: 'count', text: 'count' },
      { id: 'documentName', text: 'documentName' },
      { id: 'origin', text: 'origin' },
      { id: 'property (1),prop', text: 'property (1),prop' },
      { id: 'property (2),prop', text: 'property (2),prop' },
      { id: 'width', text: 'width' },
    ]);
  });

  it('should remove the unit appended to each quantity column name from the visible columns list and hidden columns list', () => {
    createComponent();
    component.gridOptions.columns = [{ name: 'width', caption: 'Width (ft)' }];
    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        getVisibleColumns: jasmine.createSpy('getVisibleColumns').and.returnValue([
          { name: 'itemDescription', caption: 'Item Description' },
          { name: 'itemType', caption: 'Item Type' },
          { name: 'length', caption: 'Length (ft)' },
          { name: 'property (1),prop', caption: 'property (1)' },
        ]),
      },
    };
    let gridConfig = TestBed.inject(TakeoffItemGridConfig);
    gridConfig.columnsToShow = ['width', 'length'];
    component.updateVisibleAndHiddenList();
    expect(component.visibleColumnsList).toEqual([
      { id: 'itemDescription', text: 'Item Description' },
      { id: 'itemType', text: 'Item Type' },
      { id: 'length', text: 'Length' },
      { id: 'property (1),prop', text: 'property (1)' },
    ]);
    expect(component.hiddenColumnsList).toEqual([
      { id: 'documentName', text: 'documentName' },
      { id: 'origin', text: 'origin' },
      { id: 'property (2),prop', text: 'property (2),prop' },
      { id: 'width', text: 'Width' },
    ]);
  });

  describe('onRowUpdating', () => {
    it('should call updateItemType with correct arguments on row updating', () => {
      const event = {newData: { itemType: 'window' }, key: 'itemId1', oldData: { estimateId: 'estimateId1' }};
      createComponent();
      
      const updateItemTypeSpy = spyOn(quantityTakeoffManagerFacade, 'updateItemType');
      const expectedUpdateItemTypeRequest: UpdateItemType = {
        estimateId: 'estimateId1',
        itemId: 'itemId1',
        proposedItemTypeChange: 'window'
      };
  
      component.gridOptions.onRowUpdating(<any>event);
  
      expect(updateItemTypeSpy).toHaveBeenCalledWith(expectedUpdateItemTypeRequest);
    });
  })

  describe('onRowUpdated', () => {
    it('should call closeEditCell when itemType exists in e.data', () => {
      createComponent();
      fixture.detectChanges();

      const e = { data: { itemType: 'window' } };
      component.onRowUpdated(e);
      expect(component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
    });
    it('should not call closeEditCell when itemType does not exist in e.data', () => {
      createComponent();
      const e = { data: { anotherKey: null } };
      component.gridOptions.onRowUpdated(<any>e);
      expect(component.mepGrid.dxGrid.instance.closeEditCell).not.toHaveBeenCalled();
    });
  });

  describe('onCellPrepared', () => {
    it('should show loader if the item row is expanded', fakeAsync(() => {
      createComponent();
      quantityTakeoffManagerFacade.isQuantityRestored$ = of(undefined);
      let event = {
        rowType: 'data',
        row: { isExpanded: true, key: '1', data: { id: '1' } },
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

      component.gridOptions.onCellPrepared(event as any);
      tick(2000);

      expect(component.mepGrid.dxGrid.instance.instance().beginCustomLoading).toHaveBeenCalledTimes(1);
      expect(component.loaderEnabled).toBeTruthy();
      expect(component.ExpandedRowKeys).toEqual(['1']);
    }));

    it('should end loader if the data is loaded', () => {
      let quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);
      createComponent();
      fixture.detectChanges();

      component.loaderEnabled = true;
      component.ngOnInit();

      expect(component.mepGrid.dxGrid.instance.instance().endCustomLoading).toHaveBeenCalledTimes(1);
      expect(component.loaderEnabled).toBeFalsy();
    });
  });

  describe('onElementUpdated', () => {
    it('should reload the dataSource', () => {
      createComponent();
      const mockEvent = 'id';
      let dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [{ id: '1' }],
        }),
      });
      component.mepGrid.dxGrid.dataSource = dataSource;
      const reloadDataSourceSpy = spyOn(dataSource, 'reload');
      component.onElementUpdated(mockEvent);
      expect(reloadDataSourceSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('On selecting Takeoff Item Row, the selected row must be emitted', () => {
    createComponent();
    const selectedTakeoffRowSpy = spyOn(component.selectedTakeoffRow, 'emit');

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
      parentId: null,
    } as QuantityTakeoffItem;
    quantityTakeoffManagerFacade.selectedRowItem$ = of(row);
    component.ngOnInit();

    expect(component.selectedRow).toEqual(row);
    expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(row);
  });

  it('if a takeoff Element is selected, its parent must be fetched and emitted', () => {
    const parentRow = {
      id: 'parentId',
      itemDescription: 'Test 1',
      itemType: 'window',
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
    } as QuantityTakeoffItem;

    createComponent();
    const selectedTakeoffRowSpy = spyOn(component.selectedTakeoffRow, 'emit');

    const row = {
      id: '1',
      itemDescription: 'Test 1',
      itemType: 'window',
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
      parentId: 'parentId',
    } as QuantityTakeoffItem;

    spyOn(component.takeoffItems, 'items').and.returnValue([parentRow]);

    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
    component.ngOnInit();

    expect(component.selectedRow).toEqual(row);
    expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(parentRow);
  });

  describe('addTakeoffElementButton', () => {
    it('should emit when add takeoff element button clicked', () => {
      createComponent();
      fixture.detectChanges();

      let spy = spyOn(component.addTakeoff, 'emit');
      let selectedTakeoffIdSpy = spyOn(component.selectedTakeoffId, 'emit');

      component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton').itemClicked({});
      expect(spy).toHaveBeenCalledWith({ isTakeoffElementButtonClick: true });
      expect(selectedTakeoffIdSpy).toHaveBeenCalled();
    });

    it('should be disabled if no rows are selected', () => {
      createComponent();
      component.isRowSelected = true;
      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ currentDeselectedRowKeys: [], selectedRowsData: [] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeTruthy();
    });
  });

  describe('deSelecting the rows', () => {
    it('should not clear the Takeoff Item selection if the user has clicked Takeoff Item itself', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: null,
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
      component.ngOnInit();

      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(0);
    });

    it('should clear the Takeoff Item selection if the user has clicked Takeoff Element', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '2',
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
      component.ngOnInit();

      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('validGridStateUpdate', () => {
    it('should return false if isRowSelected is true', () => {
      createComponent();
      component.isRowSelected = true;
      expect(component.validGridStateUpdate()).toBeFalsy();
      expect(component.isRowSelected).toBeFalsy();
    });
    it('should return false if elementRowSelected is true', () => {
      createComponent();
      component.elementRowSelected = true;
      expect(component.validGridStateUpdate()).toBeFalsy();
      expect(component.elementRowSelected).toBeFalsy();
    });
  });

  describe('on grid horizontal Scroll', () => {
    it('should update scrollLeft on scroll', fakeAsync(() => {
      createComponent();
      quantityTakeoffManagerFacade.isQuantityRestored$ = of(undefined);

      fixture.detectChanges();

      const mockScrollable = {
        scrollLeft: jasmine.createSpy().and.returnValue(100),
        on: (eventName: string, callback: () => void) => {
          if (eventName === 'scroll') {
            callback();
          }
        },
      };
      const mockEvent = {
        component: {
          element() {
            return {};
          },
          totalCount() {
            return 0;
          },
          getScrollable: () => mockScrollable,
        },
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

      component.mepGrid.gridOptions.onContentReady(mockEvent as any);
      tick();

      expect(component.scrollLeft).toBe(100);
    }));
  });

  describe('downloadTakeoffItems', () => {
    it('should download the takeoff data', fakeAsync(() => {
      createComponent();
      component.mepGrid.dxGrid = <any>{ instance: {}, remoteOperations: { filtering: true } };

      const saveAsSpy = spyOn(component.fileSaver, 'saveAs');
      const exportDataGridSpy = spyOn(component.excelExporter, 'exportDataGrid').and.returnValue(Promise.resolve(true));

      component.downloadTakeoffItems();
      flush();

      expect(exportDataGridSpy).toHaveBeenCalledTimes(1);
      expect(exportDataGridSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({
          component: component.mepGrid.dxGrid.instance,
          selectedRowsOnly: false,
        })
      );
      expect(saveAsSpy).toHaveBeenCalledTimes(1);
    }));
  });

  describe('Download Takeoff Data', () => {
    it('should disable download takeoff data button if there are no takeoff items', () => {
      createComponent();
      let buttonIsDisabled = false;
      quantityTakeoffManagerFacade.isQuantityRestored$ = of(undefined);
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeTruthy();
    });

    it('should not disable download takeoff data button if there are takeoff items', () => {
      createComponent();
      let buttonIsDisabled = true;

      stateService.selectedEstimateId$ = of('2');
      quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ = of(true);
      component.ngOnInit();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      expect(buttonIsDisabled).toBeFalsy();
    });

    it('should call downloadTakeoffItems when download button clicked', () => {
      createComponent();
      fixture.detectChanges();

      let spyDownloadTakeoffItems = spyOn(component, 'downloadTakeoffItems');
      component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton').itemClicked({});
      expect(spyDownloadTakeoffItems).toHaveBeenCalled();
    });
  });

  describe('customizeExcelCell', () => {
    describe('- on gridCell rowType - ', () => {
      it('should not modify excelCell value if rowType is not data', () => {
        createComponent();
        const mockGridCell = {
          rowType: 'header',
        };
        const mockOptions = {
          gridCell: mockGridCell,
          excelCell: {
            value: 'Initial Value',
          },
        };

        component.customizeExcelCell(mockOptions);
        expect(mockOptions.excelCell.value).toBe('Initial Value');
      });

      describe('- on gridCell rowType - data', () => {
        describe('- on column.dataField - ', () => {
          it('should not modify excelCell value if column.dataField is neither itemType nor jobModelID', () => {
            createComponent();
            const mockGridCell = {
              rowType: 'data',
              column: {
                dataField: 'itemDescription',
              },
            };
            const mockOptions = {
              gridCell: mockGridCell,
              excelCell: {
                value: 'M_RPC Beetle',
              },
            };

            component.customizeExcelCell(mockOptions);
            expect(mockOptions.excelCell.value).toBe('M_RPC Beetle');
          });

          it('should modify excelCell value if column.dataField is itemType', () => {
            createComponent();
            const mockGridCell = {
              rowType: 'data',
              column: {
                dataField: 'itemType',
              },
              value: 'objectType',
            };
            const mockOptions = {
              gridCell: mockGridCell,
              excelCell: {
                value: 'objectType',
              },
            };

            const transloco = TestBed.inject(TranslocoService);
            transloco.translate = <T>() => {
              return <any>'Object';
            };

            component.customizeExcelCell(mockOptions);
            expect(mockOptions.excelCell.value).toBe('Object');
          });

          it('should modify excelCell value if column.dataField is jobModelID', () => {
            createComponent();
            const mockGridCell = {
              rowType: 'data',
              column: {
                dataField: 'jobModelId',
              },
              data: {
                jobModelId: '1-1',
              },
            };
            const mockOptions = {
              gridCell: mockGridCell,
              excelCell: { value: '1-1' },
            };

            stateServiceStub.getAllDocumentNames = () => {
              return [{ id: '1-1', name: 'Document 1' }];
            };

            component.customizeExcelCell(mockOptions);
            expect(mockOptions.excelCell.value).toBe('Document 1');
          });
        });
      });
    });
  });

  it('should emit the selected element takeoff id when the cell is selected in element grid', () => {
    createComponent();
    let selectedTakeoffIdSpy = spyOn(component.selectedTakeoffId, 'emit');
    component.selectedElementTakeoffId('1');
    expect(selectedTakeoffIdSpy).toHaveBeenCalledWith('1');
  });

  it('should reload the dataSource when the quantity is restored', () => {
    createComponent();
    const dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [{ id: '1' }],
      }),
    });
    component.mepGrid.dxGrid.dataSource = dataSource;
    const reloadSpy = spyOn(dataSource, 'reload');
    quantityTakeoffManagerFacade.isQuantityRestored$ = of(true);
    component.ngOnInit();
    expect(reloadSpy).toHaveBeenCalled();
  });

  it('should not reload the dataSource when the quantity is not restored', () => {
    createComponent();
    const dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [{ id: '1' }],
      }),
    });
    component.mepGrid.dxGrid.dataSource = dataSource;
    const reloadSpy = spyOn(dataSource, 'reload');
    quantityTakeoffManagerFacade.isQuantityRestored$ = of(undefined);
    expect(reloadSpy).toHaveBeenCalledTimes(0);
  });

  it('should include id , estimateId and jobModelId in selector of dataSource and reload the dataSource on columns Change', () => {
    createComponent();

    let visibleColumnsList = [
      { id: 'itemDescription', text: 'Item Description' },
      { id: 'itemType', text: 'Item Type' },
      { id: 'count', text: 'count' },
    ];
    let dataSource = new DataSource({ load: () => Promise.resolve([]) });
    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        getVisibleColumns: jasmine.createSpy('getVisibleColumns').and.returnValue([
          { id: 'itemDescription', text: 'Item Description' },
          { id: 'itemType', text: 'Item Type' },
          { id: 'documentName', text: 'Document Name' },
        ]),
      },
    };
    component.mepGrid.dxGrid.dataSource = dataSource;
    const reloadDataSourceSpy = spyOn(dataSource, 'reload');
    fixture.detectChanges();

    component.onApplyChanges({ visibleList: visibleColumnsList });

    component.mepGrid.dxGrid.dataSource = dataSource;
    expect(component.mepGrid.dxGrid.dataSource.loadOptions().select).toEqual([
      'id',
      'estimateId',
      'jobModelId',
      'itemDescription',
      'itemType',
      'count',
    ]);
    expect(reloadDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('should call loadColumnOptions when the updated itemType is not included in jobItemTypes', () => {
    createComponent();
    let gridConfig = TestBed.inject(TakeoffItemGridConfig);
    gridConfig.jobItemTypes = ['Window'];

    quantityTakeoffFacadeStub.quantityTakeoffCommitted$ = of(undefined);
    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(QuantityTakeoffItemType.other);
    const spy = spyOn(quantityTakeoffManagerFacade, 'loadColumnOptions');
    fixture.detectChanges();
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should not call loadColumnOptions when the updated itemType is included in jobItemTypes', () => {
    createComponent();
    let gridConfig = TestBed.inject(TakeoffItemGridConfig);
    gridConfig.jobItemTypes = ['Window'];

    quantityTakeoffFacadeStub.quantityTakeoffCommitted$ = of(undefined);
    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(QuantityTakeoffItemType.window);
    const spy = spyOn(quantityTakeoffManagerFacade, 'loadColumnOptions');
    fixture.detectChanges();
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('should not load the column options when the takeoff item is committed with existing item type', () => {
    createComponent();
    let gridConfig = TestBed.inject(TakeoffItemGridConfig);
    gridConfig.jobItemTypes = ['Window'];

    let takeoffItem = {
      id: '1',
      itemDescription: 'item',
      itemType: QuantityTakeoffItemType.window,
      origin: OriginType.manual,
      estimateId: '1',
    } as QuantityTakeoffItem;

    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(undefined);
    quantityTakeoffFacadeStub.quantityTakeoffCommitted$ = of({
      payload: takeoffItem,
      type: 'quantityTakeoffCommitted',
    });
    const spy = spyOn(quantityTakeoffManagerFacade, 'loadColumnOptions');
    fixture.detectChanges();
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('should load the column options when new takeoff item is committed with item type not present in the existing items', () => {
    createComponent();
    let gridConfig = TestBed.inject(TakeoffItemGridConfig);
    gridConfig.jobItemTypes = ['window'];

    let takeoffItem = {
      id: '1',
      itemDescription: 'item',
      itemType: QuantityTakeoffItemType.other,
      origin: OriginType.manual,
      estimateId: '1',
    } as QuantityTakeoffItem;

    quantityTakeoffManagerFacade.getUpdatedItemType$ = of(undefined);
    quantityTakeoffFacadeStub.quantityTakeoffCommitted$ = of({
      payload: takeoffItem,
      type: 'quantityTakeoffCommitted',
    });
    const spy = spyOn(quantityTakeoffManagerFacade, 'loadColumnOptions');
    fixture.detectChanges();
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
