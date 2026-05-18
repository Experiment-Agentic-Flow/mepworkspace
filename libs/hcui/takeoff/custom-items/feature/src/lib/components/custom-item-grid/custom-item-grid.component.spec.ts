import { provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  CustomItemDataSourceBuilderService,
  CustomItemGridFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridComponent, MEPGridOptions, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepNoDataPlaceholderComponent } from '@hcworkspace/shared/user-interface/mep-no-data-placeholder';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, lastValueFrom, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { CustomItemGridComponent } from './custom-item-grid.component';

describe('CustomItemGridComponent', () => {
  let mockDataSource: any;
  let customItemDataSourceBuilderService: CustomItemDataSourceBuilderService;
  let itemUpdateNotificationsServiceMock: EstimateItemUpdateNotificationsService;
  let coreTakeoffApi: CoreTakeoffApi;

  let customItemGridFacade: CustomItemGridFacade;
  let stateService: StateService;

  beforeEach(() => {
    jest.resetAllMocks();

    mockDataSource = { on: jest.fn(), off: jest.fn(), items: jest.fn() };
    customItemDataSourceBuilderService = MockService(CustomItemDataSourceBuilderService, {
      getDataSource: jest.fn().mockReturnValue(mockDataSource),
    });

    itemUpdateNotificationsServiceMock = MockService(EstimateItemUpdateNotificationsService);
    spyOnAllFunctions(itemUpdateNotificationsServiceMock);

    coreTakeoffApi = MockService(CoreTakeoffApi);

    stateService = MockService(StateService, {
      contentViewType$: of(ContentViewType.UK),
      userId$: of(''),
      isDeleteTakeoffSuccessfully$: of(undefined),
      deleteErrorInformation$: of(undefined),
    });

    const mockGridOptions = (): Partial<MEPGridOptions> => {
      return {
        columns: [],
        dataSource: {} as DataSource,
        editing: {},
        keyboardNavigation: {},
        paging: {},
        scrolling: {},
        selection: {},
        toolbarOptions: {} as MEPToolbarOptions,
        stateStoring: {},
        errorRowEnabled: false,
      };
    };

    const gridConfigFactoryStub = MockService(CustomItemGridConfigFactory, {
      getGridOptions: () => <any>mockGridOptions(),
    });
    coreTakeoffApi.takeoffCreated$ = EMPTY;

    customItemGridFacade = MockService(CustomItemGridFacade, {
      refreshCustomItems$: of(),
    });
    spyOnAllFunctions(customItemGridFacade);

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
        CustomItemGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepNoDataPlaceholderComponent),
      ],
      providers: [
        { provide: CustomItemGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: StateService, useFactory: () => stateService },
        { provide: CoreTakeoffApi, useFactory: () => coreTakeoffApi },
        { provide: EstimateItemUpdateNotificationsService, useFactory: () => itemUpdateNotificationsServiceMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideProvider(CustomItemGridFacade, { useFactory: () => customItemGridFacade }).overrideProvider(
      CustomItemDataSourceBuilderService,
      { useFactory: () => customItemDataSourceBuilderService }
    );
  });

  function createComponent() {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;

    return { fixture, component };
  }

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Grid refresh', () => {
    it('should refresh when the takeoff is created', () => {
      const takeoffCreatedSubject = new Subject<void>();
      coreTakeoffApi.takeoffCreated$ = takeoffCreatedSubject.asObservable();

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      // Act
      takeoffCreatedSubject.next();
      fixture.detectChanges();

      // Assert
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should refresh when a refesh request is receieved', () => {
      const itemGridFacadeMock = TestBed.inject(CustomItemGridFacade);
      itemGridFacadeMock.refreshCustomItems$ = new BehaviorSubject(undefined);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{
        dxGrid: <DxDataGridComponent>{ instance: { refresh() {}, clearSelection() {} } },
      };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      const clearSelectionSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'clearSelection');

      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
      expect(clearSelectionSpy).toHaveBeenCalledTimes(1);
    });

    it('should not try to refresh the selected item (which the grid invokes automatically after a full refresh) when item selection exists', () => {
      const itemGridFacadeMock = TestBed.inject(CustomItemGridFacade);
      itemGridFacadeMock.refreshCustomItems$ = new BehaviorSubject(undefined);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{
        dxGrid: <DxDataGridComponent>{ instance: { refresh() {}, clearSelection() {} } },
      };

      // Clear selection called to clear the previously selected item which may not even exist in the new refreshed data
      const clearSelectionSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'clearSelection');
      fixture.detectChanges();

      expect(clearSelectionSpy).toHaveBeenCalledTimes(1);
    });

    it('should refresh when takeoff is deleted', () => {
      stateService.isDeleteTakeoffSuccessfully$ = of(true);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should not refresh when takeoff is not deleted successfully', () => {
      stateService.isDeleteTakeoffSuccessfully$ = of(false);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      expect(refreshGridSpy).not.toHaveBeenCalled();
    });

    it('should refresh and stop the spinner when delete error information is emitted', () => {
      stateService.deleteErrorInformation$ = of({ errorMessage: 'error on delete' });

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalled();
    });

    [
      { deleteErrorInformation: { errorMessage: null } },
      { deleteErrorInformation: { errorMessage: undefined } },
      { deleteErrorInformation: undefined },
      { deleteErrorInformation: null },
      { deleteErrorInformation: { errorMessage: undefined } },
    ].forEach((testData) => {
      it(`should not refresh when delete error information is null or undefined`, () => {
        stateService.deleteErrorInformation$ = of(testData.deleteErrorInformation);

        const fixture = TestBed.createComponent(CustomItemGridComponent);
        const component = fixture.componentInstance;
        component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
        const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

        fixture.detectChanges();

        expect(refreshGridSpy).not.toHaveBeenCalled();
      });
    });

    it('should refresh the grid to force clear grid update error state when an error occurs during update', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mepGridMock = {
        component: { cancelEditData() {} },
        dxGrid: { instance: <any>{ deselectAll() {}, refresh: jest.fn().mockReturnValue(Promise.resolve()) } },
      };
      component.mepGrid = mepGridMock as any;

      component.gridOptions.onDataErrorOccurred(mepGridMock as any);
      expect(mepGridMock.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should NOT refresh the grid whilst the grid is already in the process of refreshing', fakeAsync(() => {
      const refreshSubject = new Subject();
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mepGridMock = {
        component: { cancelEditData() {} },
        dxGrid: {
          instance: <any>{ deselectAll() {}, refresh: jest.fn().mockReturnValue(firstValueFrom(refreshSubject)) },
        },
      };
      component.mepGrid = mepGridMock as any;

      // Act
      component.gridOptions.onDataErrorOccurred(mepGridMock as any); // Refresh
      tick(100);
      component.gridOptions.onDataErrorOccurred(mepGridMock as any); // Ignore
      tick(100);
      refreshSubject.next(null);
      tick(100);
      component.gridOptions.onDataErrorOccurred(mepGridMock as any); // Refresh
      tick(100);

      // Assert
      expect(mepGridMock.dxGrid.instance.refresh).toHaveBeenCalledTimes(2);
    }));
  });

  describe('ngOnInit', () => {
    it('should use the CustomItemDataSourceBuilderService to get the data source', () => {
      const customItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
      jest.spyOn(customItemDataSourceBuilderService, 'getDataSource');

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(customItemDataSourceBuilderService.getDataSource).toHaveBeenCalled();
    });

    it('should notify estimate item update on successful row update', () => {
      const { fixture, component } = createComponent();
      fixture.detectChanges();

      component.gridOptions.onRowUpdated({ error: undefined } as any);

      expect(itemUpdateNotificationsServiceMock.notifyEstimateItemUpdate).toHaveBeenCalled();
    });
  });

  describe('Custom Grid Configuration', () => {
    it('should allow grid to get data from server side', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.remoteOperations).toBeTruthy();
    });

    it('should allow cell level editing', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.editing.mode).toEqual('cell');
    });

    it('should select the whole text of cell when starting to edit', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.editing.selectTextOnEditStart).toBeTruthy();
    });

    it('should show row selector to select the row', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.selection.showRowSelector).toBeTruthy();
    });

    it('should show the scroll bar when hover on the grid', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should allow on demand data loading', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(component.gridOptions.scrolling.mode).toEqual('virtual');
    });

    it('should allow grid load 100 data at a time', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.paging.pageSize).toEqual(100);
    });

    it('should allow editing on keyboard navigation', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.keyboardNavigation.editOnKeyPress).toBeTruthy();
    });

    it('should allow grid to show toolbar on the top', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.isToolbarVisible = true;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    it('should provide a storage key for saving grid state that is unique for the user and the custom item grid', () => {
      stateService.userId$ = of('user-id-1');
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('custom-items-grid-user-state-user-id-1');
    });

    it('should set grid editing refresh mode to repaint', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.editing.refreshMode).toEqual('repaint');
    });

    it('should generate a storage key from gridStoreKey input and userid for saving the custom item grid state ', () => {
      stateService.userId$ = of('user-id-1');
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.gridStoreKey = 'sampleKey';
      fixture.detectChanges();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('sampleKey-user-state-user-id-1');
    });

    it('should set repaintChangesOnly on true', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    });
  });

  it('should deselect the row when deselectRow is true', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.deselectRow = of(true);
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  it('should NOT call deselect row when deselectRow input is not supplied', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).not.toHaveBeenCalled();
  });

  it('should NOT call deselect row when deselectRow is false', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.deselectRow = of(false);
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).not.toHaveBeenCalled();
  });

  it('should hide the error row message on grid', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.errorRowEnabled).toBeFalsy();
  });

  it('should change cell to previous value when error occurs', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    const grid = { component: { cancelEditData: jest.fn(), refresh() {} } };
    component.gridOptions.onDataErrorOccurred(<any>grid);
    expect(grid.component.cancelEditData).toHaveBeenCalled();
  });

  it('should emit selectionChanged when  grid row selection changed', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.selectionChanged, 'emit');
    component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

    expect(component.selectionChanged.emit).toHaveBeenCalledWith([{ id: 1 } as any]);
  });

  describe('Grid toolbar items', () => {
    it('should be visible while isToolbarVisible is true ', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.isToolbarVisible = true;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    it('should NOT be visible while isToolbarVisible is false ', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;

      component.isToolbarVisible = false;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeFalsy();
    });

    it('should create custom item on toolbar button click', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      jest.spyOn(component.createCustomItem, 'emit');

      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.createCustomItem.emit).toHaveBeenCalled();
    });

    it('should not enable takeoff toolbar button if grid row not selected', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let expected;
      component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(expected).toBeTruthy();
    });

    it('should enable takeoff toolbar button on grid row selection', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let expected;
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });

    it('should takeoff selected custom grid row', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(component.takeoffSelectedCustomItem, 'emit');

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });
      component.gridOptions.toolbarOptions.items[2].itemClicked(undefined);

      expect(component.takeoffSelectedCustomItem.emit).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
    });

    it('should NOT clear selected custom grid row price and labor quantity values', () => {
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(component.takeoffSelectedCustomItem, 'emit');

      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: '1', laborQuantity: 100, priceQuantity: 100 }],
      });
      component.gridOptions.toolbarOptions.items[2].itemClicked(undefined);

      expect(component.takeoffSelectedCustomItem.emit).toHaveBeenCalledWith({
        id: '1',
        laborQuantity: 100,
        priceQuantity: 100,
      } as EstimateLineItem);
    });
  });

  describe('Original (unedited) value tracking', () => {
    it('should initialize original description and size values when a row is prepared', () => {
      const { fixture, component } = createComponent();
      fixture.detectChanges();

      // Act
      const event: any = { rowType: 'data', data: { sizes: ['1', '2', '3'], itemDescription: 'custom-item' } };
      component.onRowPrepared(event);

      // Assert
      expect(event.data.sizesOriginal).toEqual(['1', '2', '3']);
      expect(event.data.itemDescriptionOriginal).toEqual('custom-item');
    });

    it('should initialize original sizes as a copy to prevent reference equality issues', () => {
      const { fixture, component } = createComponent();
      fixture.detectChanges();

      // Act
      const event: any = { rowType: 'data', data: { sizes: ['1', '2', '3'], itemDescription: 'custom-item' } };
      component.onRowPrepared(event);

      // Assert
      expect(event.data.previousSizes).not.toBe(event.data.sizes);
    });

    it('should not initialize original values for non-data rows', () => {
      const { fixture, component } = createComponent();
      fixture.detectChanges();

      // Act
      const event: any = { rowType: 'filter', data: { sizes: ['1', '2', '3'], itemDescription: 'custom-item' } };
      component.onRowPrepared(event);

      // Assert
      expect(event.data.previousSizes).toBeUndefined();
      expect(event.data.previousItemDescription).toBeUndefined();
    });
  });

  describe('Custom Grid', () => {
    it('should allow cell level editing while isGridEditingDisabled is false', () => {
      const columnList: any = [
        {
          dataField: 'catalogNumber',
        },
        {
          dataField: 'itemDescription',
        },
        {
          dataField: 'material',
        },
        {
          dataField: 'size',
        },
      ];

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;

      component.isGridEditingDisabled = false;
      component.gridOptions.columns = columnList;
      fixture.detectChanges();

      component.gridOptions.columns.forEach((column) => {
        expect(column.allowEditing).toBeTruthy();
      });
    });

    it('should NOT allow cell level editing while isGridEditingDisabled is true', () => {
      const columnList: any = [
        {
          dataField: 'catalogNumber',
        },
        {
          dataField: 'itemDescription',
        },
        {
          dataField: 'material',
        },
        {
          dataField: 'size',
        },
      ];

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;

      component.isGridEditingDisabled = true;
      component.gridOptions.columns = columnList;
      fixture.detectChanges();

      component.gridOptions.columns.forEach((column) => {
        expect(column.allowEditing).toBeFalsy();
      });
    });
  });

  describe('replace custom item button', () => {
    [
      {
        tooltip: 'takeoffCustomItemsFeature.enabledReplaceButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: false }],
      },
      { tooltip: 'takeoffCustomItemsFeature.disabledReplaceButtonTooltip', state: 'disabled', selectedRowsData: [] },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of replace button if button is ${testcase.state} `, () => {
        const fixture = TestBed.createComponent(CustomItemGridComponent);
        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue(testcase.tooltip);

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual(testcase.tooltip);
      });
    });

    it('should be disabled if row has NOT been selected', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      let buttonIsDisabled = false;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(true);
    });

    it('should be enabled if row has been selected', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      let buttonIsDisabled = false;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', isAssembly: false }] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(false);
    });

    it('should always be visible', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');

      expect(item.visible).toEqual(true);
    });

    it('should emit the selected rows when replaceButton is clicked', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      const mockData = [{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      fixture.detectChanges();

      component.replaceSelectedRowClicked.emit = jest.fn();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      item.itemClicked('test');
      fixture.detectChanges();

      expect(component.replaceSelectedRowClicked.emit).toHaveBeenCalledWith({
        id: '1',
        quantity: 10,
      } as EstimateLineItem);
    });
  });

  it('should clear the selection while clearRowSelection is called', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    mockDataSource.store = jest.fn().mockReturnValue({
      store: {
        type: 'array',
        key: 'id',
        data: [<any>{ sizes: '1', quantity: 10 }, <any>{ sizes: '1', quantity: 20 }, <any>{ sizes: '2', quantity: 10 }],
      },
    });
    fixture.detectChanges();

    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {}, refresh() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    component.clearRowSelection();

    fixture.detectChanges();
    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready using requestAnimationFrame', () => {
      jest.useFakeTimers();
      mockDataSource.items = jest.fn().mockReturnValue([]); // Empty data source to satisfy no data text

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      } as any;

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      // Execute requestAnimationFrame callback
      jest.runAllTimers();
      fixture.detectChanges();

      expect(noDataDiv.innerHTML).toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
      jest.useRealTimers();
    });

    it('should not show the no data text when the grid has items', () => {
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      fixture.detectChanges();

      const grid = document.createElement('div');
      const noDataDiv = document.createElement('span');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      fixture.detectChanges();

      expect(grid.innerHTML).toContain('dx-datagrid-nodata');
    });

    it('should replace dx-datagrid-nodata with mep-no-data-placeholder when the datasource of grid is empty array', () => {
      jest.useFakeTimers();
      mockDataSource.items = jest.fn().mockReturnValue([]); // Empty data source to satisfy no data text

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      fixture.detectChanges();

      const grid = document.createElement('div');
      const noDataDiv = document.createElement('span');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const gridDataSource = mepGrid.gridOptions.dataSource as DataSource;
      gridDataSource.items = () => [];

      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      // Execute requestAnimationFrame callback
      jest.runAllTimers();
      fixture.detectChanges();

      expect(grid.innerHTML).toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
      jest.useRealTimers();
    });

    it('should use ViewContainerRef to create embedded view for no data text when datasource is empty', () => {
      jest.useFakeTimers();

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);

      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      } as any;

      fixture.detectChanges();

      // Mock empty datasource
      mockDataSource.items = jest.fn().mockReturnValue([]);

      const viewContainerRefClearSpy = jest.spyOn(component['viewContainerRef'], 'clear');
      const viewContainerRefCreateSpy = jest.spyOn(component['viewContainerRef'], 'createEmbeddedView');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      jest.runAllTimers();

      expect(viewContainerRefClearSpy).toHaveBeenCalled();
      expect(viewContainerRefCreateSpy).toHaveBeenCalledWith(component.noDataTextTemplate);
      jest.useRealTimers();
    });
  });

  describe('Window Resize', () => {
    it('should prepare no data text on window resize when datasource is empty', () => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      // Mock empty datasource
      mockDataSource.items = jest.fn().mockReturnValue([]);

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
    });

    it('should not show no data text on resize when datasource has items', () => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      // Mock datasource with items
      mockDataSource.items = jest.fn().mockReturnValue([{ id: '1', quantity: 10 }]);

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).not.toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
    });

    it('should stop listening for resize events when component is destroyed', () => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      mockDataSource.items = jest.fn().mockReturnValue([{ id: '1', quantity: 10 }]);

      fixture.destroy();

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).not.toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
    });
  });
});
