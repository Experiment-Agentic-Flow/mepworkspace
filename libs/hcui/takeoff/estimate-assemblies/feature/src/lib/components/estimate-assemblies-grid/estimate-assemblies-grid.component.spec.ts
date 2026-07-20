import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  EstimateAssembliesDataSourceBuilderService,
  EstimateAssembliesGridFacade,
  EstimateAssemblyValidationService,
} from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridComponent } from 'devextreme-angular';
import { MepNoDataPlaceholderComponent } from '@hcworkspace/shared/user-interface/mep-no-data-placeholder';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimateAssembliesGridColumnDefinition } from './configuration/estimate-assemblies-grid-column-definition';
import { EstimateAssembliesGridComponent } from './estimate-assemblies-grid.component';
import { By } from '@angular/platform-browser';

describe('EstimateAssembliesGridComponent', () => {
  let estimateAssembliesDataSourceBuilderService: EstimateAssembliesDataSourceBuilderService;
  let estimateAssembliesGridFacade: EstimateAssembliesGridFacade;
  let isAssemblyReplacedSignal: WritableSignal<boolean>;
  let itemUpdateNotificationsServiceMock: EstimateItemUpdateNotificationsService;

  beforeEach(() => {
    jest.resetAllMocks();
    isAssemblyReplacedSignal = signal(false);

    const stateService = {
      userId$: EMPTY,
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
    };

    const coreTakeoffApi = {
      takeoffSaved$: new Subject(),
    };

    const estimateAssemblyValidationServiceStub = {
      estimateAssemblyExists: of(false),
    };

    const estimateTakeoffApiMock = {
      isAssemblyReplaced: isAssemblyReplacedSignal.asReadonly(),
    };

    estimateAssembliesGridFacade = MockService(EstimateAssembliesGridFacade);
    estimateAssembliesGridFacade.refreshEstimateAssemblies$ = new Subject();
    itemUpdateNotificationsServiceMock = MockService(EstimateItemUpdateNotificationsService, {
      notifyEstimateItemUpdate: jest.fn(),
    });

    estimateAssembliesDataSourceBuilderService = MockService(EstimateAssembliesDataSourceBuilderService);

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
        EstimateAssembliesGridComponent,
        MockComponent(MepNoDataPlaceholderComponent),
        MockComponent(MEPGridComponent),
      ],
      providers: [
        EstimateAssembliesGridColumnDefinition,
        { provide: EstimateAssemblyValidationService, useFactory: () => estimateAssemblyValidationServiceStub },
        { provide: StateService, useFactory: () => stateService },
        { provide: CoreTakeoffApi, useFactory: () => coreTakeoffApi },
        { provide: EstimateTakeoffApi, useValue: estimateTakeoffApiMock },
        { provide: EstimateItemUpdateNotificationsService, useFactory: () => itemUpdateNotificationsServiceMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideProvider(EstimateAssembliesGridFacade, { useFactory: () => estimateAssembliesGridFacade });
    TestBed.overrideProvider(EstimateAssembliesDataSourceBuilderService, {
      useFactory: () => estimateAssembliesDataSourceBuilderService,
    });
  });

  it('should create', () => {
    TestBed.inject(StateService);
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should use the EstimateAssembliesDataSourceBuilderService to get the data source', () => {
      const estimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      jest.spyOn(estimateAssembliesDataSourceBuilderService, 'getDataSource');

      TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(estimateAssembliesDataSourceBuilderService.getDataSource).toHaveBeenCalled();
    });

    it('should refresh grid when the takeoffSaved$ emits a value', () => {
      const estimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      jest.spyOn(estimateAssembliesDataSourceBuilderService, 'getDataSource');
      const api = TestBed.inject(CoreTakeoffApi);
      let takeoffSavedSubject = new Subject<any>();
      api.takeoffSaved$ = takeoffSavedSubject.asObservable();

      TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      takeoffSavedSubject.next({});

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should refresh grid when the refreshEstimateAssemblies$ emits a value', () => {
      const estimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      jest.spyOn(estimateAssembliesDataSourceBuilderService, 'getDataSource');
      const facade = TestBed.inject(EstimateAssembliesGridFacade);
      let refreshEstimateAssembliesSubject = new Subject<any>();
      facade.refreshEstimateAssemblies$ = refreshEstimateAssembliesSubject.asObservable();

      TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      refreshEstimateAssembliesSubject.next({});

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should call refreshGrid when isDeleteTakeoffSuccessfully$ is true', () => {
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call refreshGrid when isDeleteTakeoffSuccessfully$ is false', () => {
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(false));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      expect(refreshGridSpy).not.toHaveBeenCalled();
    });

    it('should call refreshGrid when deleteErrorInformation$ is defined', () => {
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
      jest
        .spyOn(stateService, 'deleteErrorInformation$', 'get')
        .mockReturnValue(of({ errorMessage: 'error on delete' }));

      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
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
    ].forEach((item) => {
      it(`should not call refreshGrid when deleteErrorInformation$ is undefined`, () => {
        const stateService = TestBed.inject(StateService);
        jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
        jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(item.deleteErrorInformation));

        const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
        const component = fixture.componentInstance;
        component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
        const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

        fixture.detectChanges();

        expect(refreshGridSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('Estimate Assemblies Grid Configuration', () => {
    it('should allow grid to get data from server side', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.remoteOperations).toBeTruthy();
    });

    it('should allow cell level editing', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.editing.mode).toEqual('cell');
    });

    it('should select the whole text of cell when starting to edit', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.editing.selectTextOnEditStart).toBeTruthy();
    });

    it('should show row selector to be able select a single row', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.selection.showRowSelector).toBeTruthy();
      expect(component.gridOptions.selection.mode).toEqual('single');
    });

    it('should show the scroll bar when hover on the grid', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should allow on demand data loading', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(component.gridOptions.scrolling.mode).toEqual('virtual');
    });

    it('should allow grid load 100 data at a time', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.paging.pageSize).toEqual(100);
    });

    it('should allow editing on keyboard navigation', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.keyboardNavigation.editOnKeyPress).toBeTruthy();
    });

    it('should allow grid to show toolbar on the top', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isToolbarVisible = true;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    it('should provide a storage key for saving grid state that is unique for the user and the custom item grid', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.userId$ = of('user-id-1');
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);

      fixture.detectChanges();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('estimate-assemblies-grid-user-state-user-id-1');
    });

    it('should set grid editing refresh mode to repaint', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.editing.refreshMode).toEqual('repaint');
    });

    it('should generate a storage key from gridStoreKey input and userid for saving the custom item grid state ', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.userId$ = of('user-id-1');
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.gridStoreKey = 'sampleKey';

      fixture.detectChanges();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('sampleKey-user-state-user-id-1');
    });

    it('should set repaintChangesOnly on true', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    });
  });

  it('should deselect the row when deselectRow is true', () => {
    const stateservice = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(true);
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  it('should NOT call deselect row when deselectRow input is not supplied', () => {
    const stateservice = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).not.toHaveBeenCalled();
  });

  it('should hide the error row message on grid', () => {
    const stateservice = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component.gridOptions.errorRowEnabled).toBeFalsy();
  });

  it('should change cell to previous value when error occurs', () => {
    const stateservice = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);

    fixture.detectChanges();
    const grid = { component: { cancelEditData: jest.fn() } };
    component.gridOptions.onDataErrorOccurred(<any>grid);
    expect(grid.component.cancelEditData).toHaveBeenCalled();
  });

  it('should update selected rows when grid row selection changed', () => {
    const stateservice = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);
    fixture.detectChanges();

    component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

    // Verify selection is tracked by checking toolbar button enable state
    let disabled;
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((d) => (disabled = d));
    expect(disabled).toBeFalsy();
  });

  it('should emit selected event when grid row selection changed', () => {
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);
    fixture.detectChanges();

    let emittedData;
    component.assemblySelected.subscribe((x) => (emittedData = x));

    // Act
    component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

    expect(emittedData).toEqual({ id: 1 });
  });

  it('should NOT emit selected event when an asembly is deselected', () => {
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);
    fixture.detectChanges();

    let emittedData;
    component.assemblySelected.subscribe((x) => (emittedData = x));

    // Act
    component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

    expect(emittedData).toBeUndefined();
  });

  describe('Grid toolbar items', () => {
    it('should be visible while isToolbarVisible is true ', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isToolbarVisible = true;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    it('should NOT be visible while isToolbarVisible is false ', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isToolbarVisible = false;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeFalsy();
    });

    it('should not enable takeoff toolbar button if grid row not selected', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      let expected;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(expected).toBeTruthy();
    });

    it('should enable takeoff toolbar button on grid row selection', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      let expected;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });

    it('should takeoff selected custom grid row', () => {
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();
      jest.spyOn(component.takeoffAssemblyClicked, 'emit');

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.takeoffAssemblyClicked.emit).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
    });
  });

  describe('Estimate Assembly Grid', () => {
    it('should allow cell level editing while isGridEditingDisabled is false', () => {
      const columnList: any = [
        {
          dataField: 'itemDescription',
        },
      ];
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isGridEditingDisabled = false;
      stateservice.userId$ = of('user1');
      component.gridOptions.columns = columnList;
      fixture.detectChanges();

      component.gridOptions.columns.forEach((column) => {
        expect(column.allowEditing).toBeTruthy();
      });
    });

    it('should NOT allow cell level editing while isGridEditingDisabled is true', () => {
      const columnList: any = [
        {
          dataField: 'itemDescription',
        },
      ];
      const stateservice = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isGridEditingDisabled = true;
      component.gridOptions.columns = columnList;
      fixture.detectChanges();

      component.gridOptions.columns.forEach((column) => {
        expect(column.allowEditing).toBeFalsy();
      });
    });
  });

  it('should clear the selection while clearRowSelection is called', () => {
    const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = new DataSource({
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
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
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

      expect(noDataDiv.innerHTML).toContain('<mep-no-data-placeholder');
      jest.useRealTimers();
    });

    it('should not show the no data text when the grid has items', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);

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

      expect(grid.innerHTML).toContain('dx-datagrid-nodata');
    });

    it('should use ViewContainerRef to create embedded view for no data text', () => {
      jest.useFakeTimers();
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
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
    it('should call addNoDataText when window resize event is triggered', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;

      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);

      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      const addNoDataTextSpy = jest.spyOn(component as any, 'addNoDataText');

      window.dispatchEvent(new Event('resize'));

      expect(addNoDataTextSpy).toHaveBeenCalledWith({
        component: component.mepGrid.dxGrid.instance,
      });
    });

    it('should stop listening for resize events when component is destroyed', () => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataDiv);

      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      fixture.destroy();

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).not.toContain('<mep-no-data-placeholder');
    });
  });

  describe('Assembly Replaced Effect', () => {
    it('should refresh grid when isAssemblyReplaced signal becomes true', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.mepGrid = <MEPGridComponent>{
        dxGrid: <DxDataGridComponent>{ instance: { refresh() {}, deselectAll() {} } },
      };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      // Signal is false initially, should not refresh
      expect(refreshGridSpy).not.toHaveBeenCalled();

      // Set signal to true
      isAssemblyReplacedSignal.set(true);
      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear the selected assembly when isAssemblyReplaced signal becomes true', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {}, deselectAll() {} } } };
      const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

      // Clear selection called to clear the previously selected assembly which may not even exist in the new refreshed data
      isAssemblyReplacedSignal.set(true);
      fixture.detectChanges();

      expect(deselectSpy).toHaveBeenCalledTimes(1);
    });

    it('should not refresh grid when isAssemblyReplaced signal is false', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.mepGrid = <MEPGridComponent>{
        dxGrid: <DxDataGridComponent>{ instance: { refresh() {}, deselectAll() {} } },
      };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      // Signal remains false
      isAssemblyReplacedSignal.set(false);
      fixture.detectChanges();

      expect(refreshGridSpy).not.toHaveBeenCalled();
    });

    it('should refresh grid each time isAssemblyReplaced changes to true', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.mepGrid = <MEPGridComponent>{
        dxGrid: <DxDataGridComponent>{ instance: { refresh() {}, deselectAll() {} } },
      };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      // First replace
      isAssemblyReplacedSignal.set(true);
      fixture.detectChanges();
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);

      // Reset and replace again
      isAssemblyReplacedSignal.set(false);
      fixture.detectChanges();
      isAssemblyReplacedSignal.set(true);
      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('Grid Updates', () => {
    it('should notify via notifcation service when a grid row is updated', () => {
      const fixture = TestBed.createComponent(EstimateAssembliesGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.gridOptions.onRowUpdated({ error: undefined } as any);

      expect(itemUpdateNotificationsServiceMock.notifyEstimateItemUpdate).toHaveBeenCalled();
    });
  });
});
