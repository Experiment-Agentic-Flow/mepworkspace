import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import {
  amberCellNotificationOption,
  MEPGridHelperService,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';

import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  Assembly,
  AssemblyItemUi,
  AssemblyItemUpdate,
  CalculationBaseType,
  ContentList,
  ItemSourceType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { AssemblyDetailsGridComponent } from './assembly-details-grid.component';
import {
  AssemblyDetailsGridColumnDefinition,
  CalculationBaseTypeCombination,
} from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import DataSource from 'devextreme/data/data_source';

describe('AssemblyDetailsGridComponent', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;
  let assembliesFacade: AssembliesFacade;
  let mepGridHelperService: MEPGridHelperService;

  const mockGridOptions = {
    columns: [{ dataField: 'itemDescription' }, { dataField: 'size' }],
    toolbarOptions: {} as any,
    selection: {},
    editing: {},
    scrolling: { showScrollbar: 'onHover', rowRenderingMode: 'standard' },
  } as MEPGridOptions;
  const gridConfigStub = MockService(AssemblyDetailsGridConfig, {
    getGridOptions: () => mockGridOptions,
    columnDefinitions: {
      registerBaseValuesCallback: (options: { data?: any; key?: any }) => {},
      registerBaseValidationCallback: (options: { data?: any; key?: any }) => {},
    } as any,
  });

  const assemblyDetailsGridColumnDefinitionMock = {
    itemDescription: { dataField: 'itemDescription' },
    sizeString: { dataField: 'size' },
    base: { dataField: 'calculationBase' },
    howMany: { dataField: 'quantity' },
    howOften: { dataField: 'frequency' },
    totalQuantity: { dataField: 'totalQuantity' },
  };

  const activatedRouteMock = {
    paramMap: of({
      get: () => {},
    }),
  } as any;

  beforeEach(() => {
    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.selectedAssembly$ = of({ assemblyType: AssemblyType.Count } as Assembly);
    assembliesFacade.selectedList$ = of({ id: '', description: '' } as ContentList);
    assembliesFacade.assemblyItems$ = new Subject<AssemblyItemUi[]>();
    assembliesFacade.searchForItemsFailed$ = of(false);
    assembliesFacade.selectedDesignationInUse$ = of(false);
    mepGridHelperService = MockService(MEPGridHelperService, {
      replaceNoDataElement() {},
    });

    TestBed.configureTestingModule({
      imports: [AssemblyDetailsGridComponent],
      providers: [
        {
          provide: TranslocoService,
          useValue: {
            translate: (key) => {
              return key;
            },
          },
        },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: MEPGridHelperService, useValue: mepGridHelperService },
        { provide: AssemblyDetailsGridColumnDefinition, useValue: assemblyDetailsGridColumnDefinitionMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyDetailsGridComponent, {
      set: {
        imports: [],
        providers: [
          { provide: AssemblyDetailsGridColumnDefinition, useValue: assemblyDetailsGridColumnDefinitionMock },
          { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('NgOnInit', () => {
    it('should call setupGridOptions', () => {
      initComponent();

      jest.spyOn(component, 'setupGridOptions').mockImplementation(() => {});

      component.ngOnInit();

      expect(component.setupGridOptions).toHaveBeenCalled();
    });

    it('should set dataSource by mapping values from assemblyItems$', () => {
      const expectedAssemblies = [
        {
          id: '1',
          source: ItemSourceType.Topaz,
          sourceId: '12345677',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          isQuotedItem: true,
        } as AssemblyItemUi,
      ] as AssemblyItemUi[];

      const assemblyItem = {
        id: '1',
        source: ItemSourceType.Topaz,
        sourceId: '12345677',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
        quantity: 1,
        isQuotedItem: true,
      } as AssemblyItemUi;

      initComponent();
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItemUi[]>).next([assemblyItem] as AssemblyItemUi[]);

      expect(component.gridOptions.dataSource).toEqual(expectedAssemblies);
    });

    it('should set dataSource setting isQuotedItem to false if not set when mapping values from assemblyItems$', () => {
      const expectedAssemblies = [
        {
          id: '1',
          source: ItemSourceType.Topaz,
          sourceId: '12345677',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          isQuotedItem: false,
        } as AssemblyItemUi,
      ] as AssemblyItemUi[];

      const assemblyItem = {
        id: '1',
        source: ItemSourceType.Topaz,
        sourceId: '12345677',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
        quantity: 1,
        isQuotedItem: null,
      } as AssemblyItemUi;

      initComponent();
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItemUi[]>).next([assemblyItem] as AssemblyItemUi[]);

      expect(component.gridOptions.dataSource).toEqual(expectedAssemblies);
    });

    it.each([
      {
        testNumber: 1,
        bases: [CalculationBaseType.Count, CalculationBaseType.Absolute, CalculationBaseType.Absolute],
        idOfLastRemainingLengthOrCountItem: '0',
      },
      {
        testNumber: 2,
        bases: [CalculationBaseType.Count, CalculationBaseType.Count, CalculationBaseType.Absolute],
        idOfLastRemainingLengthOrCountItem: null,
      },
      {
        testNumber: 3,
        bases: [CalculationBaseType.Absolute, CalculationBaseType.Absolute, CalculationBaseType.Length],
        idOfLastRemainingLengthOrCountItem: '2',
      },
      { testNumber: 4, bases: [], idOfLastRemainingLengthOrCountItem: null },
      { testNumber: 4, bases: [CalculationBaseType.Length], idOfLastRemainingLengthOrCountItem: '0' },
      {
        testNumber: 5,
        bases: [CalculationBaseType.Absolute, CalculationBaseType.Absolute, CalculationBaseType.Absolute],
        idOfLastRemainingLengthOrCountItem: null,
      },
    ])('should set idOfLastRemainingLengthOrCountItem from assemblyItems$. Test number: $testNumber', (testCase) => {
      let inx = 0;
      const assemblyItems: AssemblyItemUi[] = testCase.bases
        ? testCase.bases.map((base) => ({ id: (inx++).toString(), calculationBase: base }) as AssemblyItemUi)
        : undefined;

      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);
      assembliesFacadeStub.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.idOfLastRemainingLengthOrCountItem).toEqual(testCase.idOfLastRemainingLengthOrCountItem);
    });

    it.each([
      {
        testNumber: 1,
        id: '1',
        idOfLastRemainingLengthOrCountItem: null,
        expectedTooltip: 'deleteButtonTooltip',
        isDeleteDisabled: false,
      },
      {
        testNumber: 2,
        id: '1',
        idOfLastRemainingLengthOrCountItem: '1',
        expectedTooltip: 'assemblyMustNotContainOnlyAbsoluteItems',
        isDeleteDisabled: true,
      },
      {
        testNumber: 3,
        id: '1',
        idOfLastRemainingLengthOrCountItem: '2',
        expectedTooltip: 'deleteButtonTooltip',
        isDeleteDisabled: false,
      },
      {
        testNumber: 4,
        id: null,
        idOfLastRemainingLengthOrCountItem: null,
        expectedTooltip: 'selectRowToDelete',
        isDeleteDisabled: true,
      },
    ])(
      'should set the delete button tooltip and isDisabled from the selected row. Test number: $testNumber',
      (testCase) => {
        initComponent();

        component.idOfLastRemainingLengthOrCountItem = testCase.idOfLastRemainingLengthOrCountItem;

        const selectedRow = !!testCase.id ? { id: testCase.id } : undefined;
        component.gridOptions.onSelectionChanged({ selectedRowsData: [selectedRow] } as any);

        expect(component.deleteTooltipSignal()).toEqual(`assemblies.assemblyDetailsGrid.${testCase.expectedTooltip}`);
        expect(component.deleteIsDisabledSignal()).toEqual(testCase.isDeleteDisabled);
      }
    );

    [
      { value: true, calls: 1 },
      { value: false, calls: 0 },
    ].forEach((testCase) => {
      it('should display warning message based on searchForItemsFailed$', () => {
        assembliesFacade.searchForItemsFailed$ = of(testCase.value);
        const mepHelperServiceHelperSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');

        const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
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

    it('should set showColumnPicker on true', () => {
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];

      const expected = component.gridOptions.toolbarOptions.showColumnPicker;

      expect(expected).toEqual(true);
    });

    [
      { assemblyType: AssemblyType.Count, calculationBaseType: CalculationBaseType.Count },
      { assemblyType: AssemblyType.Length, calculationBaseType: CalculationBaseType.Length },
      { assemblyType: AssemblyType.LengthAndCount, calculationBaseType: null },
    ].forEach((testCase) => {
      it(`should set selectedAssemblyType with the correct mapped value for ${testCase.assemblyType}`, () => {
        assembliesFacade.selectedAssembly$ = of({ assemblyType: testCase.assemblyType } as Assembly);
        initComponent();

        expect(component.selectedAssemblyType).toBe(testCase.calculationBaseType);
      });
    });

    it('should set isDesignationInUse from the selectedDesignationInUse$', () => {
      assembliesFacade.selectedDesignationInUse$ = of(true);
      initComponent();

      expect(component.isDesignationInUse).toBe(true);
    });
  });

  describe('setupGridOptions', () => {
    it('should set the gridOptions based on which assembbly category it is', () => {
      const gridConfig = TestBed.inject(AssemblyDetailsGridConfig);
      jest.spyOn(gridConfig, 'getGridOptions').mockReturnValue(mockGridOptions);
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      component.setupGridOptions();

      expect(gridConfig.getGridOptions).toHaveBeenCalledWith(AssemblyCategory.Designation);
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('standard');
      expect(component.gridOptions.wordWrapEnabled).toEqual(true);
      expect(component.gridOptions.editing.mode).toEqual('cell');
      expect(component.gridOptions.selection.showRowSelector).toEqual(true);
      expect(component.gridOptions.onRowValidating).toBeDefined();
    });

    it('should register baseValidationCallback if assemblyCategory is Designation and designation is in Use', () => {
      const gridConfig = TestBed.inject(AssemblyDetailsGridConfig);
      const registerBaseValidationCallbackSpy = jest.spyOn(
        gridConfig.columnDefinitions,
        'registerBaseValidationCallback'
      );

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = true;

      component.setupGridOptions();

      expect(registerBaseValidationCallbackSpy).toHaveBeenCalled();
    });
  });

  describe('validateBaseCallback', () => {
    [
      {
        selectedAssemblyType: null,
        editedItemOriginalBaseValue: CalculationBaseType.Count,
        editedItemCurrentBaseValue: CalculationBaseType.Count,
        expectedResult: true,
      },
      {
        selectedAssemblyType: null,
        editedItemOriginalBaseValue: CalculationBaseType.Length,
        editedItemCurrentBaseValue: CalculationBaseType.Count,
        expectedResult: true,
      },
      {
        selectedAssemblyType: CalculationBaseType.Length,
        editedItemOriginalBaseValue: CalculationBaseType.Length,
        editedItemCurrentBaseValue: CalculationBaseType.Count,
        expectedResult: false,
      },
      {
        selectedAssemblyType: CalculationBaseType.Length,
        editedItemOriginalBaseValue: CalculationBaseType.Count,
        editedItemCurrentBaseValue: CalculationBaseType.Length,
        expectedResult: true,
      },
      {
        selectedAssemblyType: CalculationBaseType.Length,
        editedItemOriginalBaseValue: CalculationBaseType.Length,
        editedItemCurrentBaseValue: CalculationBaseType.Length,
        expectedResult: true,
      },
      {
        selectedAssemblyType: CalculationBaseType.Count,
        editedItemOriginalBaseValue: CalculationBaseType.Absolute,
        editedItemCurrentBaseValue: CalculationBaseType.Count,
        expectedResult: true,
      },
      {
        selectedAssemblyType: CalculationBaseType.Count,
        editedItemOriginalBaseValue: CalculationBaseType.Absolute,
        editedItemCurrentBaseValue: CalculationBaseType.Length,
        expectedResult: false,
      },
      {
        selectedAssemblyType: CalculationBaseType.Count,
        editedItemOriginalBaseValue: CalculationBaseType.Count,
        editedItemCurrentBaseValue: CalculationBaseType.Absolute,
        expectedResult: true,
      },
    ].forEach((testCase) => {
      it(`should return ${testCase.expectedResult} when changing base value to ${testCase.editedItemCurrentBaseValue} from ${testCase.editedItemOriginalBaseValue} in a ${testCase.selectedAssemblyType} designation`, () => {
        initComponent();
        component.selectedAssemblyType = testCase.selectedAssemblyType as CalculationBaseType;
        const itemId = 'id';
        const mockDataSource = {
          items: () => [
            { id: itemId, calculationBase: testCase.editedItemOriginalBaseValue },
            { id: 'id2', calculationBase: testCase.editedItemCurrentBaseValue },
          ],
        } as unknown as DataSource;

        component.mepGrid = {
          dxGrid: {
            instance: {
              getDataSource: () => mockDataSource,
            } as any,
          },
        } as any;

        const result = component.validateBaseCallback({
          data: {
            id: itemId,
          },
          value: testCase.editedItemCurrentBaseValue,
        });

        expect(result).toBe(testCase.expectedResult);
      });
    });
  });

  describe('onLookupBaseValues', () => {
    it.each([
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
    ])('should return the expected base values enumeration. Test number: $testNumber', (testCase) => {
      initComponent();

      const options = {
        key: {
          id: testCase.assemblyItemId,
        },
      };

      component.idOfLastRemainingLengthOrCountItem = testCase.idOfLastRemainingItem;
      component.defaultAllowedBaseValues = testCase.defaultValues;

      const result = component.onLookupBaseValues(options);

      expect(result).toBe(testCase.expectedBaseValue);
    });
  });

  describe('onRowValidating', () => {
    it('should emit a validateAssembly event if a row has changed', () => {
      initComponent();
      const event = {
        isValid: false,
      };
      const spy = jest.spyOn(component.validateAssembly, 'emit');

      component.onRowValidating(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it('should unselect the dataGrid current selection on grid change', () => {
      const expectedSelection = [{ data: 'Some' }];
      const assemblyItems = new Subject<AssemblyItemUi[]>();
      const assembliesFacadeStub = TestBed.inject(AssembliesFacade);

      assembliesFacadeStub.assemblyItems$ = assemblyItems;

      initComponent();

      component.mepGrid = {
        dxGrid: {
          instance: <any>{
            selectRows: (param1: any[], param2: any) => Promise.resolve([]),
          },
        },
      } as any;

      jest.spyOn(component.mepGrid.dxGrid.instance, 'selectRows');
      component.onSelectionChanged({ selectedRowsData: expectedSelection });

      assemblyItems.next([{} as AssemblyItemUi]);

      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenNthCalledWith(1, [], false);
    });

    it('should provide default tooltip of delete button when NO rows in grid', () => {
      initComponent();
      (assembliesFacade.assemblyItems$ as Subject<AssemblyItemUi[]>).next([] as AssemblyItemUi[]);

      const expected = component.gridOptions.toolbarOptions.items[0].tooltip();

      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(expected).toEqual('assemblies.assemblyDetailsGrid.selectRowToDelete');
    });

    it('should disabled delete button if NO row is selected', () => {
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];

      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      const expected = component.gridOptions.toolbarOptions.items[0].isDisabled();

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected', () => {
      initComponent();
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      const expected = component.gridOptions.toolbarOptions.items[0].isDisabled();

      expect(expected).toEqual(false);
    });

    it('should call deleteSelectedAssembly() on the delete assembly button click', () => {
      jest.spyOn(assembliesFacade, 'deleteAssemblyItem');

      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;
      component.gridOptions.dataSource = [{ id: '1' }, { id: '2' }] as AssemblyItemUi[];
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      component.gridOptions.toolbarOptions.items[0].itemClicked({} as any);

      expect(assembliesFacade.deleteAssemblyItem).toHaveBeenCalledWith('1', AssemblyCategory.Assembly);
    });
  });

  describe('onRowUpdated', () => {
    it('should update the assembly item properties', () => {
      const updateAssemblyItem: AssemblyItemUpdate = {
        id: '1',
        quantity: 5,
        frequency: 10,
        calculationBase: CalculationBaseType.Count,
        isQuotedItem: true,
      };
      const event = {
        data: updateAssemblyItem,
      };

      const spyUpdateAssemblyItem = jest.spyOn(assembliesFacade, 'updateAssemblyItem');

      initComponent();

      component.onRowUpdated(event);

      expect(spyUpdateAssemblyItem).toHaveBeenCalledWith(updateAssemblyItem);
    });

    it('should update the assembly item properties - absolute base', () => {
      const updateAssemblyItem: AssemblyItemUpdate = {
        id: '1',
        quantity: 5,
        frequency: 10,
        calculationBase: CalculationBaseType.Absolute,
      };
      const event = {
        data: updateAssemblyItem,
      };

      const spyUpdateAssemblyItem = jest.spyOn(assembliesFacade, 'updateAssemblyItem');

      initComponent();

      component.onRowUpdated(event);

      const expectedUpdateAssemblyItem = { ...updateAssemblyItem, frequency: 1.0 };

      expect(spyUpdateAssemblyItem).toHaveBeenCalledWith(expectedUpdateAssemblyItem);
    });

    it('should set frequency santized props null which was modified during import process while base modified to absolute', () => {
      const updateAssemblyItem: AssemblyItemUpdate = {
        id: '1',
        quantity: 5,
        frequency: 10,
        calculationBase: CalculationBaseType.Absolute,
        sanitizedProps: { frequency: 'santized' },
      };
      const event = {
        data: updateAssemblyItem,
      };

      const spyUpdateAssemblyItem = jest.spyOn(assembliesFacade, 'updateAssemblyItem');

      initComponent();

      component.onRowUpdated(event);

      const expectedUpdateAssemblyItem = { ...updateAssemblyItem, frequency: 1.0, sanitizedProps: { frequency: null } };

      expect(spyUpdateAssemblyItem).toHaveBeenCalledWith(expectedUpdateAssemblyItem);
    });
  });

  describe('onKeyDown', () => {
    it('should emit a validateAssembly event on KeyDown when the key is Escape', () => {
      initComponent();
      const event = {
        event: {
          key: 'Escape',
        },
      };
      const spy = jest.spyOn(component.validateAssembly, 'emit');
      component.gridOptions.onKeyDown(event as any);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onCellPrepared', () => {
    it('should add "read-only-cell" class to cell element if calculationBase is "Absolute"', () => {
      initComponent();

      const event = {
        rowType: 'data',
        column: {
          dataField: 'frequency',
        },
        data: {
          calculationBase: 'Absolute',
        },
        cellElement: {
          classList: {
            add: jest.fn(),
            remove: jest.fn(),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
      expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
    });

    it('should remove "read-only-cell" class from cell element if calculationBase is not "Absolute"', () => {
      initComponent();

      const event = {
        rowType: 'data',
        column: {
          dataField: 'frequency',
        },
        data: {
          calculationBase: 'Count',
        },
        cellElement: {
          classList: {
            add: jest.fn(),
            remove: jest.fn(),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).not.toHaveBeenCalled();
      expect(event.cellElement.classList.remove).toHaveBeenCalledWith('read-only-cell');
    });
  });

  describe('onEditingStart', () => {
    it('should cancel editing if calculationBase is "Absolute" and column is "frequency"', () => {
      initComponent();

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
      initComponent();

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
      initComponent();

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

  describe('Highlight sanitized data', () => {
    it('should show an amber notification with tooltip when sanitized data exists for the current field', () => {
      initComponent();
      var cellInfo = { data: { sanitizedProps: { propA: 'santized' } }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification.visible).toBeTruthy();
      expect(notification.iconImageUrl).toEqual(amberCellNotificationOption().iconImageUrl);
      expect(notification.tooltip).toEqual('assemblies.assemblyDetailsGrid.sanitizedTooltip');
    });

    it('should NOT show an amber notification with tooltip when sanitized data does not exists for the current field', () => {
      initComponent();
      var cellInfo = { data: { sanitizedProps: { propB: 'santized' } }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification).toBeUndefined();
    });

    it('should NOT show an amber notification when sanitized data does not exist', () => {
      initComponent();
      var cellInfo = { data: { sanitizedProps: null }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification).toBeUndefined();
    });

    it('should NOT show an amber notification when the sanitized data has been cleared due to editing', () => {
      initComponent();
      var cellInfo = { data: { sanitizedProps: { propA: null } }, column: { dataField: 'propA' } };
      var notification = component.gridOptions.extensionMethods.showCellNotification(cellInfo);

      expect(notification).toBeUndefined();
    });
  });

  describe('ngOnDestroy', () => {
    it('should close any subscribed observables', () => {
      initComponent();
      fixture.detectChanges();
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
