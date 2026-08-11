import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPGridComponent,
  MEPGridHelperService,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { skip, take } from 'rxjs/operators';
import { AssemblyItemsGridComponent } from './assembly-items-grid.component';
import {
  AssemblyItemsGridDefinition,
  CalculationBaseTypeCombination,
} from './configuration/assembly-items-grid-column-definition';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';

describe('AssemblyItemsGridComponent', () => {
  let component: AssemblyItemsGridComponent;
  let fixture: ComponentFixture<AssemblyItemsGridComponent>;
  let itemsFacadeStub: AssemblyItemsFacade;
  let mepGridHelperService: MEPGridHelperService;
  let CoreTakeoffApiStub: CoreTakeoffApi;
  let userSettingsApiStub: UserSettingsApi;
  let userSettingsState: Record<string, any>;
  let assemblyFacadeStub: AssemblyFacade;
  let assemblyItemsGridDefinitionStub: AssemblyItemsGridDefinition;

  const assemblyTypeSubject = new BehaviorSubject<AssemblyType>(AssemblyType.LengthAndCount);

  const assemblyItemsSubject = new BehaviorSubject<AssemblyItem[]>([
    {
      estimateLineItemId: 'eliid1',
      assemblyItemId: 'id1',
      itemId: 'item1',
      itemType: 'item-type',
      catalog: Catalog.Assemblies,
      itemDescription: 'test1',
      quantity: 1,
      measureType: ItemMeasureType.Count,
      catalogNumber: 'cat1',
      laborHours: 0,
      manufacturer: 'manu1',
      priceQuantity: 1,
      laborQuantity: 1,
      size: 'M',
      unitPrice: 1,
      frequency: 1,
      totalQuantity: 0,
      laborValues: {},
    },
  ]);

  beforeEach(async () => {
    itemsFacadeStub = MockService(AssemblyItemsFacade, {
      assemblyItems$: assemblyItemsSubject.asObservable(),
    });

    mepGridHelperService = MockService(MEPGridHelperService, {
      replaceNoDataElement() {},
    });

    CoreTakeoffApiStub = MockService(CoreTakeoffApi, {
      takeoffStarted$: of({} as any),
      activeTakeoff$: of({} as any),
      isMeasureLinked$: of(false),
      contentLoadFailed$: of(false),
    });

    assemblyFacadeStub = MockService(AssemblyFacade, {
      assemblyType$: assemblyTypeSubject.asObservable(),
    });

    userSettingsState = {};

    userSettingsApiStub = {
      updateUserSettings: jest.fn(),
      userSettings: (() => userSettingsState) as any,
      loadedPromise: jest.fn() as any,
      linkedSetting: jest.fn() as any,
    } as jest.Mocked<UserSettingsApi>;

    assemblyItemsGridDefinitionStub = <AssemblyItemsGridDefinition>{
      itemDescription: { dataField: 'itemDescription' },
      sizeString: { dataField: 'size' },
      base: { dataField: 'calculationBase' },
      howMany: { dataField: 'quantity' },
      howOften: { dataField: 'frequency' },
      totalQuantity: { dataField: 'totalQuantity' },
      registerBaseValuesCallback: (options: { data?: any; key?: any }) => {},
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        AssemblyItemsGridComponent,
      ],
      providers: [
        { provide: AssemblyFacade, useValue: assemblyFacadeStub },
        { provide: AssemblyItemsFacade, useValue: itemsFacadeStub },
        { provide: CoreTakeoffApi, useValue: CoreTakeoffApiStub },
        { provide: MEPGridHelperService, useValue: mepGridHelperService },
        {
          provide: AssemblyItemsGridDefinition,
          useValue: assemblyItemsGridDefinitionStub,
        },
        { provide: UserSettingsApi, useValue: userSettingsApiStub },
        { provide: MepDialogService, useValue: MockService(MepDialogService) },
        provideZoneChangeDetection(),
      ],
    }).overrideComponent(AssemblyItemsGridComponent, {
      remove: {
        imports: [SharedUserInterfaceMepGridModule],
      },
      add: {
        imports: [MockModule(SharedUserInterfaceMepGridModule)],
      },
    });

    TestBed.overrideProvider(AssemblyItemsFacade, {
      useFactory: () => itemsFacadeStub,
    });
    TestBed.overrideProvider(AssemblyFacade, {
      useFactory: () => assemblyFacadeStub,
    });

    await TestBed.compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('takeoffStarted$', () => {
    it('should call initFromAssemblyType every time takeoffStarted$ emits', fakeAsync(() => {
      const takeoffStartedSubject = new Subject<any>();
      const assemblyTypeSubject = new BehaviorSubject<AssemblyType>(AssemblyType.Count);

      CoreTakeoffApiStub = MockService(CoreTakeoffApi, {
        takeoffStarted$: takeoffStartedSubject.asObservable(),
        activeTakeoff$: of({} as any),
        isMeasureLinked$: of(false),
        contentLoadFailed$: of(false),
      });

      assemblyFacadeStub = MockService(AssemblyFacade, {
        assemblyType$: assemblyTypeSubject.asObservable(),
      });

      TestBed.overrideProvider(CoreTakeoffApi, { useValue: CoreTakeoffApiStub });
      TestBed.overrideProvider(AssemblyFacade, { useValue: assemblyFacadeStub });

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;

      jest.spyOn(component, 'initFromAssemblyType');

      // First emission
      takeoffStartedSubject.next({ mode: TakeoffMode.Edit, isLinked: false });
      flush();
      expect(component.initFromAssemblyType).toHaveBeenCalledTimes(1);
      expect(component.initFromAssemblyType).toHaveBeenCalledWith(AssemblyType.Count);
      expect(component.isInEditMode).toBe(true);
      expect(component.isInLinkingMode).toBe(false);

      // Second emission with different assembly type
      assemblyTypeSubject.next(AssemblyType.Length);
      takeoffStartedSubject.next({ mode: TakeoffMode.Add, isLinked: true });
      flush();
      expect(component.initFromAssemblyType).toHaveBeenCalledTimes(2);
      expect(component.initFromAssemblyType).toHaveBeenCalledWith(AssemblyType.Length);
      expect(component.isInEditMode).toBe(false);
      expect(component.isInLinkingMode).toBe(true);

      // Third emission with yet another assembly type
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);
      takeoffStartedSubject.next({ mode: TakeoffMode.Edit, isLinked: false });
      flush();
      expect(component.initFromAssemblyType).toHaveBeenCalledTimes(3);
      expect(component.initFromAssemblyType).toHaveBeenCalledWith(AssemblyType.LengthAndCount);
      expect(component.isInEditMode).toBe(true);
      expect(component.isInLinkingMode).toBe(false);
    }));
  });

  describe('Delete icon clicked', () => {
    it('should call deleteSelectedAssemblyItem() on the delete assembly button click', () => {
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      jest.spyOn(component, 'deleteSelectedAssemblyItem').mockReturnValue(null);
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.deleteSelectedAssemblyItem).toHaveBeenCalled();
    });
  });

  describe('Add icon clicked', () => {
    it('should emit addItemClicked on the add assembly button click', () => {
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);

      fixture.detectChanges();

      jest.spyOn(component.addItemClicked, 'emit').mockReturnValue(null);
      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.addItemClicked.emit).toHaveBeenCalled();
    });
  });

  describe('deleteSelectedAssemblyItem', () => {
    it('should deleteRow on confirming delete action and the disable the delete button on confirm', fakeAsync(() => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemDeleted').mockReturnValue(null);
      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          refresh: () => {},
          selectRows: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.pipe().subscribe((disabled) => emits.push(disabled));
      component.deleteSelectedAssemblyItem('1234');

      expect(assemblyItemsFacade.itemDeleted).toHaveBeenCalledWith('1234');
      expect(emits[0]).toEqual(true);
      flush();
    }));

    it('should not deleteRow if confirmation dialog is cancelled', fakeAsync(() => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemDeleted').mockReturnValue(null);
      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      fixture.detectChanges();

      component.deleteSelectedAssemblyItem('1234');

      expect(assemblyItemsFacade.itemDeleted).not.toHaveBeenCalled();
    }));

    it('should not deleteRow if user cancels confirmation', fakeAsync(() => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemDeleted').mockReturnValue(null);
      TestBed.inject(AssemblyItemsFacade);
      const dialog = TestBed.inject(MepDialogService);
      jest.spyOn(dialog, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      fixture.detectChanges();

      component.deleteSelectedAssemblyItem('1234');

      expect(assemblyItemsFacade.itemDeleted).not.toHaveBeenCalled();
    }));

    it('should enable the delete icon if a row has been selected and more than one row exists in the grid', () => {
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          refresh: () => {},
          selectRows: () => {},
        },
        dataSource: [{ id: '1' }, { id: '2' }],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$
        .pipe(skip(1))
        .subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toEqual(false);
    });

    it('should disable the delete icon if no row selected', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          refresh: () => {},
          selectRows: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.pipe().subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(emits[0]).toEqual(true);
    });
    it('should disable the delete icon if only one row in the grid', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }]);
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          refresh: () => {},
          selectRows: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$
        .pipe(skip(1))
        .subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toEqual(true);
    });
  });

  describe('onSelectionChanged', () => {
    it('should emit the selected row', () => {
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.selectedRow$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toEqual({ id: '1' });
    });

    it('should emit undefined if no row selected', () => {
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.selectedRow$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowData: [] });

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('configureDeleteTooltipText()', () => {
    it('should provide a translated tooltip of listCannotBeEmpty while list has only one item and any row is selected', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }]);
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          refresh: () => {},
          selectRows: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.pipe(skip(1)).subscribe((text) => emits.push(text));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toContain('assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty');
    });
  });

  describe('Grid Columns()', () => {
    it('should set the columns', () => {
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.columns).toBeTruthy();
      expect(component.gridOptions.columns.length).toBe(6);
      expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
      expect(component.gridOptions.columns[1].dataField).toEqual('size');
      expect(component.gridOptions.columns[2].dataField).toEqual('calculationBase');
      expect(component.gridOptions.columns[3].dataField).toEqual('quantity');
      expect(component.gridOptions.columns[4].dataField).toEqual('frequency');
      expect(component.gridOptions.columns[5].dataField).toEqual('totalQuantity');
    });

    it('should allow editing when not a designation', () => {
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.columns).toBeTruthy();
      expect(component.gridOptions.columns.length).toBe(6);
      expect(component.gridOptions.columns[2].dataField).toEqual('calculationBase');
      expect(component.gridOptions.columns[2].allowEditing).toEqual(true);
      expect(component.gridOptions.columns[3].dataField).toEqual('quantity');
      expect(component.gridOptions.columns[3].allowEditing).toEqual(true);
      expect(component.gridOptions.columns[4].dataField).toEqual('frequency');
      expect(component.gridOptions.columns[4].allowEditing).toEqual(true);
    });

    it('should not allow editing when a designation', () => {
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.gridOptions.columns).toBeTruthy();
      expect(component.gridOptions.columns.length).toBe(6);
      expect(component.gridOptions.columns[2].dataField).toEqual('calculationBase');
      expect(component.gridOptions.columns[2].allowEditing).toEqual(false);
      expect(component.gridOptions.columns[3].dataField).toEqual('quantity');
      expect(component.gridOptions.columns[3].allowEditing).toEqual(false);
      expect(component.gridOptions.columns[4].dataField).toEqual('frequency');
      expect(component.gridOptions.columns[4].allowEditing).toEqual(false);
    });
  });

  describe('configure grid options', () => {
    it('should configure gridOptions', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItems.noItems') {
          return 'No assembly items found.' as any;
        }
        return '' as any;
      });
      TestBed.inject(AssemblyItemsFacade);
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.editing.mode).toEqual('cell');
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.noDataText).toEqual('No assembly items found.');
      expect(component.gridOptions.selection.showRowSelector).toEqual(true);
      expect(component.gridOptions.repaintChangesOnly).toEqual(true);
      expect(component.gridOptions.allowColumnReordering).toEqual(false);
      expect(component.gridOptions.stateStoring.enabled).toEqual(true);
      expect(component.gridOptions.stateStoring.type).toEqual('custom');
      expect(component.gridOptions.stateStoring.customSave).toBeDefined();
      expect(component.gridOptions.stateStoring.customLoad).toBeDefined();
      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
    });

    it('should save and load state through user settings for specialized assembly items grid', () => {
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const savedState = {
        columns: [
          { dataField: 'itemDescription', visibleIndex: 0, visible: true, width: 100 },
          { dataField: 'size', visibleIndex: 1, visible: true, width: 100 },
          { dataField: 'calculationBase', visibleIndex: 2, visible: true, width: 100 },
          { dataField: 'quantity', visibleIndex: 3, visible: true, width: 100 },
          { dataField: 'frequency', visibleIndex: 4, visible: true, width: 100 },
          { dataField: 'totalQuantity', visibleIndex: 5, visible: true, width: 100 },
        ],
        filterValues: ['itemDescription', 'contains', 'test'],
      };

      userSettingsState = {
        specializedAssemblyItemsGrid: savedState,
      };

      component.gridOptions.stateStoring.customSave({
        ...savedState,
        selectedRowKeys: ['1'],
        searchText: 'a',
        pageIndex: 1,
      } as any);

      const loadedState = component.gridOptions.stateStoring.customLoad();

      expect(userSettingsApiStub.updateUserSettings).toHaveBeenCalledWith('specializedAssemblyItemsGrid', {
        columns: savedState.columns,
      });
      expect(loadedState).toEqual(savedState);
    });

    it('should load saved state when passing live grid columns into customLoad', () => {
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.gridOptions.columns.push({ dataField: 'extraColumn' } as any);

      userSettingsState = {
        specializedAssemblyItemsGrid: {
          columns: [{ dataField: 'itemDescription', visibleIndex: 0, visible: true, width: 100 }],
        },
      };

      const loadedState = component.gridOptions.stateStoring.customLoad();

      expect(loadedState).toEqual(userSettingsState.specializedAssemblyItemsGrid);
    });

    it('should hide the toolbar when a designation', () => {
      TestBed.inject(AssemblyItemsFacade);
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.gridOptions.toolbarOptions.visible).toEqual(false);
    });

    it('should set the noDataText different when a designation', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItems.noItems') {
          return 'No assembly items found.' as any;
        }
        if (key === 'assembliesTakeoffFeature.assemblyItems.noDesignationItems') {
          return 'No designation items found.' as any;
        }
        return '' as any;
      });
      TestBed.inject(AssemblyItemsFacade);
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.gridOptions.noDataText).toEqual('No designation items found.');
    });
  });

  it('should set the dataSource with changes to asssemblyItems', () => {
    TestBed.inject(AssemblyItemsFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    assemblyItemsSubject.next([
      {
        estimateLineItemId: 'eliid1',
        assemblyItemId: 'id1',
        itemId: 'item1',
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
        measureType: ItemMeasureType.Count,
        catalogNumber: 'cat1',
        laborHours: 0,
        manufacturer: 'manu1',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'M',
        unitPrice: 1,
        frequency: 1,
        totalQuantity: 1,
        itemType: 'item-type',
        laborValues: {},
      },
    ]);

    expect(component.gridOptions.dataSource).toEqual([
      {
        estimateLineItemId: 'eliid1',
        assemblyItemId: 'id1',
        itemId: 'item1',
        itemType: 'item-type',
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
        measureType: ItemMeasureType.Count,
        isCalculationBaseDisabled: false,
        catalogNumber: 'cat1',
        frequency: 1,
        laborHours: 0,
        manufacturer: 'manu1',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'M',
        unitPrice: 1,
        totalQuantity: 1,
        laborValues: {},
      },
    ]);
  });

  [
    { value: true, calls: 1 },
    { value: false, calls: 0 },
  ].forEach((testCase) => {
    it('should display warning message based on contentLoadFailed$', () => {
      CoreTakeoffApiStub.contentLoadFailed$ = of(testCase.value);
      const mepHelperServiceHelperSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      fixture.detectChanges();
      expect(mepHelperServiceHelperSpy).toHaveBeenCalledTimes(testCase.calls);
    });
  });

  describe('ngOnInit', () => {
    describe('isMeasureLinked$', () => {
      it('is linked, should disable the delete item button', () => {
        TestBed.inject(AssemblyItemsFacade);
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const coreTakeoffApi = TestBed.inject(CoreTakeoffApi);
        coreTakeoffApi.isMeasureLinked$ = of(true);

        component.ngOnInit();

        let expected: boolean;
        component.gridOptions.toolbarOptions.items[0].disableItem$
          .pipe(take(1))
          .subscribe((disabled) => (expected = disabled));

        expect(expected).toEqual(true);
        expect(component.isLinked).toEqual(true);
      });

      [null, undefined].forEach((testCase) => {
        it('should filter out undefined or null events', () => {
          TestBed.inject(AssemblyItemsFacade);
          const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          const coreTakeoffApi = TestBed.inject(CoreTakeoffApi);
          coreTakeoffApi.isMeasureLinked$ = of(testCase);

          component.isLinked = false;

          component.ngOnInit();

          expect(component.isLinked).toEqual(false);
        });
      });

      it('is not linked, should also unselect the row', () => {
        TestBed.inject(AssemblyItemsFacade);
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const coreTakeoffApi = TestBed.inject(CoreTakeoffApi);
        coreTakeoffApi.isMeasureLinked$ = of(false);

        component.isLinked = true;

        component.ngOnInit();

        let isRowUndefined: boolean;
        component.selectedRow$.pipe(take(1)).subscribe((row) => (isRowUndefined = row === undefined));

        expect(component.isLinked).toEqual(false);
        expect(isRowUndefined).toEqual(true);
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.unsubscribe$, 'next').mockImplementation();

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('onSaving', () => {
    it('should call itemsCountChanged if an items quantity is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemCountChanged');

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { cancel: false, changes: [{ data: { quantity: 5 }, key: { assemblyItemId: 'id1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemCountChanged).toHaveBeenCalledWith('id1', 5);
    });

    it('should call itemsCountChanged if an items quantity is changed to zero', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemCountChanged').mockImplementation();

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { cancel: false, changes: [{ data: { quantity: 0 }, key: { assemblyItemId: 'id1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemCountChanged).toHaveBeenCalledWith('id1', 0);
    });

    it('should call itemsFrequencyChange if an items frequency is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemFrequencyChanged').mockImplementation();

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { cancel: false, changes: [{ data: { frequency: 10 }, key: { assemblyItemId: 'id1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemFrequencyChanged).toHaveBeenCalledWith('id1', 10);
    });

    it('should call itemsFrequencyChange if an items frequency is changed to Zero', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemFrequencyChanged').mockImplementation();

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { cancel: false, changes: [{ data: { frequency: 0 }, key: { assemblyItemId: 'id1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemFrequencyChanged).toHaveBeenCalledWith('id1', 0);
    });

    it('should call itemCalculationBaseChanged if an items calculationBase is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(assemblyItemsFacade, 'itemCalculationBaseChanged').mockImplementation();
      TestBed.inject(AssemblyItemsFacade);

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = {
        cancel: false,
        changes: [{ data: { calculationBase: CalculationBaseType.Count }, key: { assemblyItemId: 'id1' } }],
      };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemCalculationBaseChanged).toHaveBeenCalledWith('id1', CalculationBaseType.Count);
    });
  });

  describe('onLookupBaseValues', () => {
    [
      {
        testNumber: 1,
        assemblyItemId: '1',
        idOfLastRemainingItem: '1',
        defaultValues: CalculationBaseTypeCombination.All,
        expectedBaseValue: CalculationBaseTypeCombination.CountAndLength,
      },
      {
        testNumber: 2,
        assemblyItemId: '1',
        idOfLastRemainingItem: null,
        defaultValues: CalculationBaseTypeCombination.All,
        expectedBaseValue: CalculationBaseTypeCombination.All,
      },
      {
        testNumber: 3,
        assemblyItemId: '2',
        idOfLastRemainingItem: '1',
        defaultValues: CalculationBaseTypeCombination.CountAndAbsolute,
        expectedBaseValue: CalculationBaseTypeCombination.CountAndAbsolute,
      },
    ].forEach((testCase) => {
      it(`should return the expected base values enumeration. Test number: ${testCase.testNumber}`, () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const options = {
          key: {
            assemblyItemId: testCase.assemblyItemId,
          },
        };

        component.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem = testCase.idOfLastRemainingItem;
        component.defaultAllowedBaseValues = testCase.defaultValues;

        const result = component.onLookupBaseValues(options);

        expect(result).toBe(testCase.expectedBaseValue);
      });
    });
  });

  describe('onCellPrepared', () => {
    [
      {
        testNumber: 1,
        rowType: 'data',
        dataField: 'frequency',
        isCBDisabled: false,
        calculationBase: CalculationBaseType.Absolute,
        expectedIsReadonly: true,
      },
      {
        testNumber: 2,
        rowType: 'data',
        dataField: 'frequency',
        isCBDisabled: false,
        calculationBase: CalculationBaseType.Count,
        expectedIsReadonly: false,
      },
      {
        testNumber: 3,
        rowType: 'dummy',
        dataField: 'frequency',
        isCBDisabled: false,
        calculationBase: CalculationBaseType.Absolute,
        expectedIsReadonly: null,
      },
      {
        testNumber: 4,
        rowType: 'data',
        dataField: 'calculationBase',
        isCBDisabled: true,
        calculationBase: CalculationBaseType.Count,
        expectedIsReadonly: true,
      },
      {
        testNumber: 5,
        rowType: 'data',
        dataField: 'calculationBase',
        isCBDisabled: false,
        calculationBase: CalculationBaseType.Absolute,
        expectedIsReadonly: false,
      },
      {
        testNumber: 6,
        rowType: 'dummy',
        dataField: 'calculationBase',
        isCBDisabled: true,
        calculationBase: CalculationBaseType.Count,
        expectedIsReadonly: null,
      },
    ].forEach((testCase) => {
      it(`should add or remove "read-only-cell" class to cell element. Test number: ${testCase.testNumber}`, () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const event = {
          rowType: testCase.rowType,
          column: {
            dataField: testCase.dataField,
          },
          data: {
            calculationBase: testCase.calculationBase,
            isCalculationBaseDisabled: testCase.isCBDisabled,
          },
          cellElement: {
            classList: {
              add: jest.fn().mockName('add'),
              remove: jest.fn().mockName('remove'),
            },
          },
        };

        component.onCellPrepared(event);

        if (testCase.expectedIsReadonly === true) {
          expect(event.cellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
          expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
        } else if (testCase.expectedIsReadonly === false) {
          expect(event.cellElement.classList.add).not.toHaveBeenCalled();
          expect(event.cellElement.classList.remove).toHaveBeenCalledWith('read-only-cell');
        } else {
          expect(event.cellElement.classList.add).not.toHaveBeenCalled();
          expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
        }
      });
    });

    it(`should add "read-only-cell" class to cell element on all datafields, when is a designation and row type is data`, () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.assemblyCategory = AssemblyCategory.Designation;
      const event = {
        rowType: 'data',
        column: {
          dataField: 'test',
        },
        cellElement: {
          classList: {
            add: jest.fn().mockName('add'),
            remove: jest.fn().mockName('remove'),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
      expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
    });

    it(`should not add "read-only-cell" class to cell element on all datafields, when is a designation and row type is not data`, () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.assemblyCategory = AssemblyCategory.Designation;

      const event = {
        rowType: 'not data',
        column: {
          dataField: 'test',
        },
        cellElement: {
          classList: {
            add: jest.fn().mockName('add'),
            remove: jest.fn().mockName('remove'),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).not.toHaveBeenCalled();
      expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
    });
  });

  describe('onEditingStart', () => {
    it('should cancel editing if calculationBase is "Absolute" and column is "frequency"', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = {
        data: {
          calculationBase: 'Absolute',
        },
        column: {
          dataField: 'frequency',
        },
        cancel: false,
      };

      component.onEditingStart(event);

      expect(event.cancel).toEqual(true);
    });

    it('should not cancel editing if calculationBase is not "Absolute"', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = {
        data: {
          calculationBase: 'Count',
        },
        column: {
          dataField: 'frequency',
        },
        cancel: false,
      };

      component.onEditingStart(event);

      expect(event.cancel).toEqual(false);
    });

    it('should not cancel editing if column is not "frequency"', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = {
        data: {
          calculationBase: 'Absolute',
        },
        column: {
          dataField: 'otherColumn',
        },
        cancel: false,
      };

      component.onEditingStart(event);

      expect(event.cancel).toEqual(false);
    });
  });

  describe('initFromAssemblyType', () => {
    [
      {
        assemblyType: AssemblyType.Count,
        isInEditMode: true,
        expected: CalculationBaseTypeCombination.CountAndAbsolute,
      },
      {
        assemblyType: AssemblyType.Length,
        isInEditMode: true,
        expected: CalculationBaseTypeCombination.LengthAndAbsolute,
      },
      { assemblyType: AssemblyType.Count, isInEditMode: false, expected: CalculationBaseTypeCombination.All },
      { assemblyType: AssemblyType.Length, isInEditMode: false, expected: CalculationBaseTypeCombination.All },
      { assemblyType: AssemblyType.LengthAndCount, isInEditMode: true, expected: CalculationBaseTypeCombination.All },
      { assemblyType: AssemblyType.LengthAndCount, isInEditMode: false, expected: CalculationBaseTypeCombination.All },
    ].forEach((testCase) => {
      it('should initFromAssemblyType', () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.isInEditMode = testCase.isInEditMode;
        component.isLinked = true;

        component.initFromAssemblyType(testCase.assemblyType);

        expect(component.defaultAllowedBaseValues).toBe(testCase.expected);
      });
    });
  });

  describe('initFromAssemblyItems', () => {
    [
      {
        testNumber: 1,
        bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: false,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: 1,
          singleLengthItemIndex: 0,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 2,
        bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: 1,
          singleLengthItemIndex: 0,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [0, 1],
      },
      {
        testNumber: 3,
        bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Length],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: 1,
          singleLengthItemIndex: -1,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [1],
      },
      {
        testNumber: 4,
        bases: [CalculationBaseType.Count, CalculationBaseType.Count, CalculationBaseType.Length],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: 2,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [2],
      },
      {
        testNumber: 5,
        bases: [
          CalculationBaseType.Count,
          CalculationBaseType.Count,
          CalculationBaseType.Length,
          CalculationBaseType.Absolute,
        ],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: 2,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [2],
      },
      {
        testNumber: 6,
        bases: [
          CalculationBaseType.Count,
          CalculationBaseType.Count,
          CalculationBaseType.Length,
          CalculationBaseType.Length,
          CalculationBaseType.Absolute,
        ],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: -1,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 7,
        bases: [
          CalculationBaseType.Count,
          CalculationBaseType.Count,
          CalculationBaseType.Length,
          CalculationBaseType.Absolute,
        ],
        assemblyType: AssemblyType.LengthAndCount,
        isMeasureNotEditable: false,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: 2,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 8,
        bases: [CalculationBaseType.Count, CalculationBaseType.Absolute, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.Count,
        isMeasureNotEditable: false,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: 0,
          singleLengthItemIndex: -1,
          hasAllCountItems: true,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: '0',
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 9,
        bases: [CalculationBaseType.Count, CalculationBaseType.Absolute, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.Count,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: 0,
          singleLengthItemIndex: -1,
          hasAllCountItems: true,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: '0',
        },
        expectedIndicesOfDisabledCalculationBase: [0],
      },
      {
        testNumber: 10,
        bases: [CalculationBaseType.Absolute, CalculationBaseType.Length, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.Length,
        isMeasureNotEditable: false,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: 1,
          hasAllCountItems: false,
          hasAllLengthItems: true,
          idOfLastRemainingLengthOrCountItem: '1',
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 11,
        bases: [CalculationBaseType.Absolute, CalculationBaseType.Length, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.Length,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: 1,
          hasAllCountItems: false,
          hasAllLengthItems: true,
          idOfLastRemainingLengthOrCountItem: '1',
        },
        expectedIndicesOfDisabledCalculationBase: [1],
      },
      {
        testNumber: 12,
        bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.Length,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: -1,
          hasAllCountItems: false,
          hasAllLengthItems: true,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 13,
        bases: [CalculationBaseType.Count, CalculationBaseType.Absolute, CalculationBaseType.Count],
        assemblyType: AssemblyType.Count,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: -1,
          hasAllCountItems: true,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 14,
        bases: [CalculationBaseType.Absolute, CalculationBaseType.Absolute, CalculationBaseType.Absolute],
        assemblyType: AssemblyType.Length,
        isMeasureNotEditable: true,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: -1,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
      },
      {
        testNumber: 15,
        bases: undefined,
        assemblyType: AssemblyType.Length,
        isMeasureNotEditable: false,
        expectedItemsPropertiesCache: {
          singleCountItemIndex: -1,
          singleLengthItemIndex: -1,
          hasAllCountItems: false,
          hasAllLengthItems: false,
          idOfLastRemainingLengthOrCountItem: null,
        },
        expectedIndicesOfDisabledCalculationBase: [],
        refreshWasCalled: false,
      },
    ].forEach((testCase) => {
      it(`should initialize member properties properly and refresh the grid. Test case number: ${testCase.testNumber}`, () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        let refreshWasCalled = false;
        let selectRowsWasCalled = false;

        const dxGridMock = {
          instance: {
            refresh: () => {
              refreshWasCalled = true;
            },
            selectRows: () => {
              selectRowsWasCalled = true;
            },
          },
        };

        component.mepGrid.dxGrid = dxGridMock as any;
        component.itemsPropertiesCache.items = [];
        component.isInLinkingMode = testCase.isMeasureNotEditable ? true : false;

        let inx = 0;
        const assemblyItems: AssemblyItem[] = testCase.bases
          ? testCase.bases.map(
              (base) => ({ assemblyItemId: (inx++).toString(), calculationBase: base }) as AssemblyItem
            )
          : undefined;

        component.initFromAssemblyItems(assemblyItems, testCase.assemblyType);

        expect(component.itemsPropertiesCache.singleCountItemIndex).toBe(
          testCase.expectedItemsPropertiesCache.singleCountItemIndex
        );
        expect(component.itemsPropertiesCache.singleLengthItemIndex).toBe(
          testCase.expectedItemsPropertiesCache.singleLengthItemIndex
        );
        expect(component.itemsPropertiesCache.hasAllCountItems).toBe(
          testCase.expectedItemsPropertiesCache.hasAllCountItems
        );
        expect(component.itemsPropertiesCache.hasAllLengthItems).toBe(
          testCase.expectedItemsPropertiesCache.hasAllLengthItems
        );
        expect(component.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem).toBe(
          testCase.expectedItemsPropertiesCache.idOfLastRemainingLengthOrCountItem
        );
        const expectedRefreshWasCalled = testCase.refreshWasCalled ?? true; // If the property is missing then we expect that the grid will be refreshed
        expect(refreshWasCalled).toBe(expectedRefreshWasCalled);
        expect(selectRowsWasCalled).toBe(true);

        const actualIndicesOfDisabledCalculationBase = component.itemsPropertiesCache.items
          .map((item, index) => (item.isCalculationBaseDisabled ? index : -1))
          .filter((index) => index !== -1);
        expect(actualIndicesOfDisabledCalculationBase).toEqual(testCase.expectedIndicesOfDisabledCalculationBase);
      });
    });
  });

  describe('disableCellEditor', () => {
    [
      {
        testCaseNumber: 1,
        dataField: 'dummy',
        isCalculationBaseDisabled: true,
        expectedIsRowDisabled: false,
      },
      {
        testCaseNumber: 2,
        dataField: 'dummy',
        isCalculationBaseDisabled: false,
        expectedIsRowDisabled: false,
      },
      {
        testCaseNumber: 3,
        dataField: 'calculationBase',
        isCalculationBaseDisabled: false,
        expectedIsRowDisabled: false,
      },
      {
        testCaseNumber: 4,
        dataField: 'calculationBase',
        isCalculationBaseDisabled: true,
        expectedIsRowDisabled: true,
      },
    ].forEach((testCase) => {
      it(`should enable/disable the cell. Test case number: ${testCase.testCaseNumber}`, () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const row = { isCalculationBaseDisabled: testCase.isCalculationBaseDisabled };
        expect(component.gridOptions.disableCellEditor(testCase.dataField, 0, row)).toBe(
          testCase.expectedIsRowDisabled
        );
      });
    });
  });

  describe('getItemDeleteTooltipKey', () => {
    [
      {
        testNumber: 1,
        totalNumberOfItems: 0,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedTooltip: 'assemblyItemListCannotBeEmpty',
      },
      {
        testNumber: 2,
        totalNumberOfItems: 1,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: true,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: '1',
        expectedTooltip: 'assemblyItemListCannotBeEmpty',
      },
      {
        testNumber: 3,
        totalNumberOfItems: 2,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedTooltip: 'selectRowToDelete',
        isUndefinedRow: true,
      },
      {
        testNumber: 4,
        totalNumberOfItems: 2,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: true,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedTooltip: 'assemblyMustContainCountAndLengthItems',
      },
      {
        testNumber: 5,
        totalNumberOfItems: 2,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedTooltip: 'deleteButtonTooltip',
      },
      {
        testNumber: 6,
        totalNumberOfItems: 2,
        measureIsNotEditable: false,
        isCalculationBaseDisabled: true,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedTooltip: 'deleteButtonTooltip',
      },
      {
        testNumber: 7,
        totalNumberOfItems: 2,
        measureIsNotEditable: false,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: '1',
        expectedTooltip: 'assemblyMustNotContainOnlyAbsoluteItems',
      },
      {
        testNumber: 8,
        totalNumberOfItems: 2,
        measureIsNotEditable: false,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: '2',
        expectedTooltip: 'deleteButtonTooltip',
      },
    ].forEach((testCase) => {
      it(`should test if getItemDeleteTooltipKey returns the correct value. Test number ${testCase.testNumber}`, () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const assemblyItem = <AssemblyItem>{
          assemblyItemId: testCase.assemblyItemId,
        };
        assemblyItem['isCalculationBaseDisabled'] = testCase.isCalculationBaseDisabled;

        component.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem = testCase.idOfLastRemainingCorLItem;
        component.isInLinkingMode = testCase.measureIsNotEditable;

        const items = [];
        for (let i = 0; i < testCase.totalNumberOfItems; i++) {
          items.push(assemblyItem); // We can add the same item, it doesn' matter, since we only check the length of the array
        }

        const row = testCase.isUndefinedRow === true ? undefined : assemblyItem; // Needed to test the scenario where no row is selected
        const result = component.getItemDeleteTooltipKey(row, items);
        expect(result).toBe(`assembliesTakeoffFeature.assemblyItems.${testCase.expectedTooltip}`);
      });
    });
  });

  describe('getItemDeleteIsDisabled', () => {
    [
      {
        testNumber: 1,
        totalNumberOfItems: 0,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedIsDisabled: true,
      },
      {
        testNumber: 2,
        totalNumberOfItems: 1,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: true,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: '1',
        expectedIsDisabled: true,
      },
      {
        testNumber: 3,
        totalNumberOfItems: 2,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedIsDisabled: true,
        isUndefinedRow: true,
      },
      {
        testNumber: 4,
        totalNumberOfItems: 2,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: true,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedIsDisabled: true,
      },
      {
        testNumber: 5,
        totalNumberOfItems: 2,
        measureIsNotEditable: true,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedIsDisabled: false,
      },
      {
        testNumber: 6,
        totalNumberOfItems: 2,
        measureIsNotEditable: false,
        isCalculationBaseDisabled: true,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: null,
        expectedIsDisabled: false,
      },
      {
        testNumber: 7,
        totalNumberOfItems: 2,
        measureIsNotEditable: false,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: '1',
        expectedIsDisabled: true,
      },
      {
        testNumber: 8,
        totalNumberOfItems: 2,
        measureIsNotEditable: false,
        isCalculationBaseDisabled: false,
        assemblyItemId: '1',
        idOfLastRemainingCorLItem: '2',
        expectedIsDisabled: false,
      },
    ].forEach((testCase) => {
      it(`should test if getItemDeleteIsDisabled returns the correct value. Test number ${testCase.testNumber}`, () => {
        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const assemblyItem = <AssemblyItem>{
          assemblyItemId: testCase.assemblyItemId,
        };
        assemblyItem['isCalculationBaseDisabled'] = testCase.isCalculationBaseDisabled;

        component.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem = testCase.idOfLastRemainingCorLItem;
        component.isInLinkingMode = testCase.measureIsNotEditable;

        const items = [];
        for (let i = 0; i < testCase.totalNumberOfItems; i++) {
          items.push(assemblyItem); // We can add the same item, it doesn' matter, since we only check the length of the array
        }

        const row = testCase.isUndefinedRow === true ? undefined : assemblyItem; // Needed to test the scenario where no row is selected
        const result = component.getItemDeleteIsDisabled(row, items);
        expect(result).toBe(testCase.expectedIsDisabled);
      });
    });
  });
});
