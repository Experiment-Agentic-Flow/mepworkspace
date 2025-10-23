import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  CustomItemDataSourceBuilderService,
  CustomItemGridFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridComponent, MEPGridOptions, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { CustomItemGridComponent } from './custom-item-grid.component';
import { MepNoDataPlaceholderComponent } from '@hcworkspace/shared/user-interface/mep-no-data-placeholder';
describe('CustomItemGridComponent', () => {
  let customItemDataSourceBuilderService = MockService(CustomItemDataSourceBuilderService);
  spyOnAllFunctions(customItemDataSourceBuilderService);

  let customItemGridFacade: CustomItemGridFacade;
  let stateService = {
    contentViewType$: EMPTY as Observable<ContentViewType>,
    userId$: EMPTY,
    get isDeleteTakeoffSuccessfully$() {
      return EMPTY;
    },
    get deleteErrorInformation$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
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

    const coreTakeoffFacade = {
      takeoffSuccess$: EMPTY,
    };

    customItemGridFacade = MockService(CustomItemGridFacade);
    spyOnAllFunctions(customItemGridFacade);
    customItemGridFacade.refreshCustomItems$ = new Subject<void>();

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
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: CustomItemDataSourceBuilderService, useValue: customItemDataSourceBuilderService },
      ],
    }).compileComponents();

    TestBed.overrideProvider(CustomItemGridFacade, { useFactory: () => customItemGridFacade });
  });

  it('should create', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should use the CustomItemDataSourceBuilderService to get the data source', () => {
      const customItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
      jest.spyOn(customItemDataSourceBuilderService, 'getDataSourceConfiguration');
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(customItemDataSourceBuilderService.getDataSourceConfiguration).toHaveBeenCalled();
    });

    it('should refresh grid when the takeoffSuccess$ emits a value', () => {
      const customItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
      jest.spyOn(customItemDataSourceBuilderService, 'getDataSourceConfiguration');
      const facade = TestBed.inject(CoreTakeoffFacade);
      facade.takeoffSuccess$ = new BehaviorSubject(undefined);
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should refresh grid when the takeoffSuccess$ emits a value', () => {
      const customItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
      jest.spyOn(customItemDataSourceBuilderService, 'getDataSourceConfiguration');
      const facade = TestBed.inject(CustomItemGridFacade);
      facade.refreshCustomItems$ = new BehaviorSubject(undefined);
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should call refreshGrid when isDeleteTakeoffSuccessfully$ is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call refreshGrid when isDeleteTakeoffSuccessfully$ is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(false));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      fixture.detectChanges();

      expect(refreshGridSpy).not.toHaveBeenCalled();
    });

    it('should call refreshGrid and stop the spinner when deleteErrorInformation$ is defined', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
      jest
        .spyOn(stateService, 'deleteErrorInformation$', 'get')
        .mockReturnValue(of({ errorMessage: 'error on delete' }));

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
    ].forEach((item) => {
      it(`should not call refreshGrid when deleteErrorInformation$ is undefined`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentViewType$ = of(ContentViewType.UK);
        jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
        jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(item.deleteErrorInformation));

        const fixture = TestBed.createComponent(CustomItemGridComponent);
        const component = fixture.componentInstance;
        component.mepGrid = <MEPGridComponent>{ dxGrid: <DxDataGridComponent>{ instance: { refresh() {} } } };
        const refreshGridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'refresh');

        fixture.detectChanges();

        expect(refreshGridSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('Custom Grid Configuration', () => {
    it('should allow grid to get data from server side', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.remoteOperations).toBeTruthy();
    });

    it('should allow cell level editing', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.editing.mode).toEqual('cell');
    });

    it('should select the whole text of cell when starting to edit', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.editing.selectTextOnEditStart).toBeTruthy();
    });

    it('should show row selector to select the row', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.selection.showRowSelector).toBeTruthy();
    });

    it('should show the scroll bar when hover on the grid', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should allow on demand data loading', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(component.gridOptions.scrolling.mode).toEqual('virtual');
    });

    it('should allow grid load 100 data at a time', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.paging.pageSize).toEqual(100);
    });

    it('should allow editing on keyboard navigation', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.keyboardNavigation.editOnKeyPress).toBeTruthy();
    });

    it('should allow grid to show toolbar on the top', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isToolbarVisible = true;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    it('should provide a storage key for saving grid state that is unique for the user and the custom item grid', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      stateservice.userId$ = of('user-id-1');
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);

      fixture.detectChanges();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('custom-items-grid-user-state-user-id-1');
    });

    it('should set grid editing refresh mode to repaint', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.editing.refreshMode).toEqual('repaint');
    });

    it('should generate a storage key from gridStoreKey input and userid for saving the custom item grid state ', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      stateservice.userId$ = of('user-id-1');
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.gridStoreKey = 'sampleKey';

      fixture.detectChanges();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('sampleKey-user-state-user-id-1');
    });

    it('should set repaintChangesOnly on true', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    });
  });

  it('should deselect the row when deselectRow is true', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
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
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).not.toHaveBeenCalled();
  });

  it('should hide the error row message on grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component.gridOptions.errorRowEnabled).toBeFalsy();
  });

  it('should change cell to previous value when error occurs', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);

    fixture.detectChanges();
    const grid = { component: { cancelEditData: jest.fn() } };
    component.gridOptions.onDataErrorOccurred(<any>grid);
    expect(grid.component.cancelEditData).toHaveBeenCalled();
  });

  it('should emit selectionChanged when  grid row selection changed', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = {} as DataSource;
    component.deselectRow = of(false);
    fixture.detectChanges();

    jest.spyOn(component.selectionChanged, 'emit');
    component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

    expect(component.selectionChanged.emit).toHaveBeenCalledWith([{ id: 1 } as any]);
  });

  describe('Grid toolbar items', () => {
    it('should be visible while isToolbarVisible is true ', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isToolbarVisible = true;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    it('should NOT be visible while isToolbarVisible is false ', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      component.isToolbarVisible = false;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.visible).toBeFalsy();
    });

    it('should create custom item on toolbar button click', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();
      jest.spyOn(component.createCustomItem, 'emit');

      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.createCustomItem.emit).toHaveBeenCalled();
    });

    it('should not enable takeoff toolbar button if grid row not selected', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      let expected;
      component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(expected).toBeTruthy();
    });

    it('should enable takeoff toolbar button on grid row selection', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      let expected;
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });

    it('should takeoff selected custom grid row', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();
      jest.spyOn(component.takeoffSelectedCustomItem, 'emit');

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });
      component.gridOptions.toolbarOptions.items[2].itemClicked(undefined);

      expect(component.takeoffSelectedCustomItem.emit).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
    });

    it('should NOT clear selected custom grid row price and labor quantity values', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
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

  describe('onEditingStart()', () => {
    it('onEditingStart() of Sizes column should set sizes to previousSize value', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      const event: any = { column: { dataField: 'sizes' }, data: { sizes: ['1', '2', '3'] } };

      component.onEditingStart(event);

      expect(event.data.previousSize).toEqual(['1', '2', '3']);
    });

    it('onEditingStart() of other than Sizes column should not set previousSize value', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = {} as DataSource;
      component.deselectRow = of(false);
      fixture.detectChanges();

      const event: any = { column: { dataField: 'differentColumn' }, data: { sizes: ['1', '2', '3'] } };

      component.onEditingStart(event);

      expect(event.data.previousSize).toBeUndefined();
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
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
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
      const stateservice = TestBed.inject(StateService);
      stateservice.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);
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
        const stateService = TestBed.inject(StateService);
        stateService.contentViewType$ = of(ContentViewType.UK);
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
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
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
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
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
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(CustomItemGridComponent);

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');

      expect(item.visible).toEqual(true);
    });

    it('should emit the selected rows when replaceButton is clicked', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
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
    const stateService = TestBed.inject(StateService);
    stateService.contentViewType$ = of(ContentViewType.UK);
    const fixture = TestBed.createComponent(CustomItemGridComponent);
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
      stateService.contentViewType$ = of(ContentViewType.UK);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((translationKey) => {
        switch (translationKey) {
          case 'takeoffCustomItemsFeature.customItem.noEstimateCustomItemsInfoTitle':
            return 'noEstimateCustomItemsInfoTitle';
          case 'takeoffCustomItemsFeature.customItem.noEstimateCustomItemsInfo':
            return 'noEstimateCustomItemsInfo';
          default:
            return '';
        }
      });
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
      stateService.contentViewType$ = of(ContentViewType.UK);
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
      const mockDataSource = {
        items: jest.fn().mockReturnValue([]),
        store: jest.fn().mockReturnValue({
          key: jest.fn().mockReturnValue('id'),
        }),
        load: jest.fn().mockResolvedValue([]),
      } as unknown as DataSource;
      jest.spyOn(customItemDataSourceBuilderService, 'getDataSourceConfiguration').mockReturnValue({
        dataSource: mockDataSource,
      });

      stateService.contentViewType$ = of(ContentViewType.UK);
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
      stateService.contentViewType$ = of(ContentViewType.UK);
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
      component.dataSource = {
        items: () => [],
      } as any;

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
      stateService.contentViewType$ = of(ContentViewType.UK);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((translationKey) => {
        switch (translationKey) {
          case 'takeoffCustomItemsFeature.customItem.noEstimateCustomItemsInfoTitle':
            return 'noEstimateCustomItemsInfoTitle';
          case 'takeoffCustomItemsFeature.customItem.noEstimateCustomItemsInfo':
            return 'noEstimateCustomItemsInfo';
          default:
            return '';
        }
      });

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
      component.dataSource = {
        items: () => [],
      } as any;

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
    });

    it('should not show no data text on resize when datasource has items', () => {
      stateService.contentViewType$ = of(ContentViewType.UK);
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
      component.dataSource = {
        items: () => [{ id: '1', quantity: 10 }],
      } as any;

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).not.toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
    });

    it('should stop listening for resize events when component is destroyed', () => {
      stateService.contentViewType$ = of(ContentViewType.UK);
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

      component.dataSource = {
        items: () => [],
      } as any;

      const addNoDataTextSpy = jest.spyOn(component as any, 'addNoDataText');

      fixture.destroy();

      window.dispatchEvent(new Event('resize'));

      expect(noDataDiv.innerHTML).not.toContain('<mep-no-data-placeholder></mep-no-data-placeholder>');
    });
  });
});
