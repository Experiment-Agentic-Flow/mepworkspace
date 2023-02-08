import { AssemblyLengthCountDetailsComponent } from './assembly-length-count-details.component';
import { AssemblyLengthCountItemsGridDefinition } from './configuration/assembly-length-count-items-grid-column-definition';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { SimpleChanges } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { AssemblyCalculationService } from '@hcworkspace/takeoff/estimate/data-access';
import DataSource from 'devextreme/data/data_source';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('AssemblyLengthCountDetailsComponent', () => {
  let component: AssemblyLengthCountDetailsComponent;
  let fixture: ComponentFixture<AssemblyLengthCountDetailsComponent>;

  const assemblyLengthCountItemsGridDefinitionStub = <AssemblyLengthCountItemsGridDefinition>{
    itemDescription: { dataField: 'itemDescription' },
    sizeString: { dataField: 'sizeString' },
    base: { dataField: 'measureType' },
    howMany: { dataField: 'assemblyItemQuantity' },
    howOften: { dataField: 'assemblyItemFrequency' },
    totalQuantity: { dataField: 'quantity' },
  };

  const assemblyCalculationServiceStub = MockService(AssemblyCalculationService, {
    calculateTotal() {
      return undefined;
    },
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [
        AssemblyLengthCountDetailsComponent,
        MockComponent(MEPGridComponent),
        MockComponent(AccordionComponent),
      ],
      providers: [
        {
          provide: AssemblyLengthCountItemsGridDefinition,
          useFactory: () => assemblyLengthCountItemsGridDefinitionStub,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService),
        },
        { provide: AssemblyCalculationService, useValue: assemblyCalculationServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should leave the assembly details storage key undefined when a user Id is NOT configured', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.assemblyDetailsStorageKey).toEqual(undefined);
  });

  it('should build the assembly details storage key when a user Id is configured', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    component.userId = 'test-user-id';
    fixture.detectChanges();

    expect(component.assemblyDetailsStorageKey).toEqual('assembly-details-accordion-test-user-id');
  });

  it('should set grid columns', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.columns).toBeTruthy();
    expect(component.gridOptions.columns.length).toBe(6);
    expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
    expect(component.gridOptions.columns[1].dataField).toEqual('sizeString');
    expect(component.gridOptions.columns[2].dataField).toEqual('measureType');
    expect(component.gridOptions.columns[3].dataField).toEqual('assemblyItemQuantity');
    expect(component.gridOptions.columns[4].dataField).toEqual('assemblyItemFrequency');
    expect(component.gridOptions.columns[5].dataField).toEqual('quantity');
  });

  it('should configure gridOptions', () => {
    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => {
      if (key === 'estimateTakeoffFeature.assemblyDetails.noItems') {
        return 'No assembly items found.' as any;
      }

      return '' as any;
    });
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.noDataText).toEqual('No assembly items found.');
    expect(component.gridOptions.selection.showRowSelector).toEqual(true);
    expect(component.gridOptions.keyExpr).toEqual('id');
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    expect(component.gridOptions.allowColumnReordering).toEqual(false);
    expect(component.gridOptions.onRowUpdated).toBeDefined();
    expect(component.gridOptions.onRowUpdating).toBeDefined();
    expect(component.gridOptions.onSelectionChanged).toBeDefined();
    expect(component.gridOptions.onToolbarPreparing).toBeDefined();
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
  });

  it('should set the gridOptions dataSource on ngOnInit', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;

    const inputAssemblyItems = [
      <EstimateLineItem>{
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
        measureType: ItemMeasureType.Count,
      },
      <EstimateLineItem>{
        catalog: Catalog.Assemblies,
        itemDescription: 'test2',
        quantity: 2,
        measureType: ItemMeasureType.Count,
      },
    ];
    component.assemblyItems = inputAssemblyItems;
    fixture.detectChanges();

    expect(component.gridOptions.dataSource).toBeDefined();
    expect((component.gridOptions.dataSource as DataSource).store()).toBeDefined();
    expect((component.gridOptions.dataSource as DataSource).store().key()).toEqual('id');

    const items = [];
    (component.gridOptions.dataSource as DataSource)
      .store()
      .load()
      .then((rows) => items.push(...(rows as EstimateLineItem[])));

    expect(items).toEqual(inputAssemblyItems);
  });

  describe('ngOnChanges', () => {
    it('should disable editing for `base` column when annotation has been started', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;

      component.isDrawingItems = true;

      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
      ] as any;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            option() {},
            columnOption: jasmine.createSpy('columnOption'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              store: jasmine.createSpy('store').and.returnValue({
                push: jasmine.createSpy('push'),
              }),
            }),
            getVisibleColumns: jasmine
              .createSpy('getVisibleColumns')
              .and.returnValue([{ name: 'measureType', cssClass: 'css-class' }]),
          } as any,
        } as any,
      } as any;

      const newAssemblyItem = {
        id: '3',
        itemDescription: 'item-c',
        assemblyItemQuantity: 50,
        measureType: ItemMeasureType.Count,
        assemblyItemFrequency: 5,
      };
      const newChanges: SimpleChanges = {
        newAssemblyItem: {
          currentValue: newAssemblyItem,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.mepGrid.dxGrid.instance.getDataSource().store().push).toHaveBeenCalledWith([
        { type: 'insert', data: newAssemblyItem, index: 0 },
      ]);

      expect((component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)).toEqual([
        'measureType',
        'allowEditing',
        false,
      ]);
    });

    it('should be disabled add assembly button in the toolbar when annotation has been started', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;
      component.isDrawingItems = true;

      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
      ] as any;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            option() {},
            columnOption: jasmine.createSpy('columnOption'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              store: jasmine.createSpy('store').and.returnValue({
                push: jasmine.createSpy('push'),
              }),
            }),
            getVisibleColumns: jasmine
              .createSpy('getVisibleColumns')
              .and.returnValue([{ name: 'measureType', cssClass: 'css-class' }]),
          } as any,
        } as any,
      } as any;

      const newAssemblyItem = {
        id: '3',
        itemDescription: 'item-c',
        assemblyItemQuantity: 50,
        measureType: ItemMeasureType.Count,
        assemblyItemFrequency: 5,
      };
      const newChanges: SimpleChanges = {
        newAssemblyItem: {
          currentValue: newAssemblyItem,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disabled) => (expected = disabled));

      expect(expected).toEqual(true);
    });

    it('should not throw when dxGrid has undefined', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;

      component.isDrawingItems = true;

      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
      ] as any;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: undefined,
      } as any;

      const newAssemblyItem = {
        id: '3',
        itemDescription: 'item-c',
        assemblyItemQuantity: 50,
        measureType: ItemMeasureType.Count,
        assemblyItemFrequency: 5,
      };
      const newChanges: SimpleChanges = {
        newAssemblyItem: {
          currentValue: newAssemblyItem,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.gridOptions.columns).toBeTruthy();
      expect(component.gridOptions.columns.length).toBe(6);
    });

    it('should not throw when mepGrid has undefined', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;

      component.isDrawingItems = true;

      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
      ] as any;
      fixture.detectChanges();

      component.mepGrid = undefined;

      const newAssemblyItem = {
        id: '3',
        itemDescription: 'item-c',
        assemblyItemQuantity: 50,
        measureType: ItemMeasureType.Count,
        assemblyItemFrequency: 5,
      };
      const newChanges: SimpleChanges = {
        newAssemblyItem: {
          currentValue: newAssemblyItem,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.gridOptions.columns).toBeTruthy();
      expect(component.gridOptions.columns.length).toBe(6);
    });

    it('should recalculate the assembly item total by calling calculateTotal', () => {
      const assemblyCalculationService: AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      const calculateTotalSpy = spyOn(assemblyCalculationService, 'calculateTotal').and.returnValues(25, 20);
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.lengthQuantity = 5;
      component.countQuantity = 2;
      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
        {
          id: '2',
          itemDescription: 'item-b',
          assemblyItemQuantity: 50,
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 5,
        },
      ] as any;
      fixture.detectChanges();

      const quantityColumn = component.gridOptions.columns.find((c) => c.dataField === 'quantity');

      const rowTotals = [];
      (component.gridOptions.dataSource as DataSource)
        .store()
        .load()
        .then((rows) => {
          (rows as EstimateLineItem[]).forEach((assemblyItemRow) => {
            rowTotals.push(quantityColumn.calculateCellValue(assemblyItemRow));
            expect(calculateTotalSpy).toHaveBeenCalledWith(
              assemblyItemRow,
              component.lengthQuantity,
              component.countQuantity
            );
          });
        });

      expect(rowTotals[0]).toEqual(25);
      expect(rowTotals[1]).toEqual(20);
    });

    it('should calculate the assembly item total as 0 when there is no quantity defined', () => {
      const assemblyCalculationService: AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      spyOn(assemblyCalculationService, 'calculateTotal').and.returnValues(0, 0);
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.lengthQuantity = undefined;
      component.countQuantity = undefined;
      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 0,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
        {
          id: '2',
          itemDescription: 'item-b',
          assemblyItemQuantity: 0,
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 5,
        },
      ] as any;
      fixture.detectChanges();

      const quantityColumn = component.gridOptions.columns.find((c) => c.dataField === 'quantity');

      const rowTotals = [];
      (component.gridOptions.dataSource as DataSource)
        .store()
        .load()
        .then((rows) => {
          (rows as EstimateLineItem[]).forEach((assemblyItemRow) => {
            rowTotals.push(quantityColumn.calculateCellValue(assemblyItemRow));
          });
        });

      expect(rowTotals[0]).toEqual(0);
      expect(rowTotals[1]).toEqual(0);
    });

    it('should insert the new item in store when changes contain newAssemblyItem', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
      ] as any;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            option() {},
            columnOption: jasmine.createSpy('columnOption'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              store: jasmine.createSpy('store').and.returnValue({
                push: jasmine.createSpy('push'),
              }),
            }),
            getVisibleColumns: jasmine
              .createSpy('getVisibleColumns')
              .and.returnValue([{ name: 'measureType', cssClass: 'css-class' }]),
          } as any,
        } as any,
      } as any;

      const newAssemblyItem = {
        id: '3',
        itemDescription: 'item-c',
        assemblyItemQuantity: 50,
        measureType: ItemMeasureType.Count,
        assemblyItemFrequency: 5,
      };
      const newChanges: SimpleChanges = {
        newAssemblyItem: {
          currentValue: newAssemblyItem,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.mepGrid.dxGrid.instance.getDataSource().store().push).toHaveBeenCalledWith([
        { type: 'insert', data: newAssemblyItem, index: 0 },
      ]);
    });

    it('should not insert the new item in store when changes does not contain newAssemblyItem', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
      ] as any;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            columnOption: jasmine.createSpy('columnOption'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              store: jasmine.createSpy('store').and.returnValue({
                push: jasmine.createSpy('push'),
              }),
            }),
            getVisibleColumns: jasmine
              .createSpy('getVisibleColumns')
              .and.returnValue([{ name: 'measureType', cssClass: 'css-class' }]),
          } as any,
        } as any,
      } as any;

      const newChanges: SimpleChanges = {} as any;
      component.ngOnChanges(newChanges);

      expect(component.mepGrid.dxGrid.instance.getDataSource().store().push).not.toHaveBeenCalled();
    });

    it('should reload the grid store when assembly items have been changed', () => {
      const oldAssemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
        {
          id: '2',
          itemDescription: 'item-b',
          assemblyItemQuantity: 20,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 3,
        },
      ];

      const newAssemblyItems = [
        {
          id: '3',
          itemDescription: 'item-c',
          assemblyItemQuantity: 50,
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 5,
        },
        {
          id: '4',
          itemDescription: 'item-d',
          assemblyItemQuantity: 60,
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 5,
        },
      ];

      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = newAssemblyItems as any;
      fixture.detectChanges();

      const newChanges: SimpleChanges = {
        assemblyItems: {
          currentValue: newAssemblyItems,
          firstChange: null,
          previousValue: oldAssemblyItems,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.gridOptions.dataSource).toBeDefined();
      expect((component.gridOptions.dataSource as DataSource).store()).toBeDefined();
      expect((component.gridOptions.dataSource as DataSource).store().key()).toEqual('id');

      const items = [];
      (component.gridOptions.dataSource as DataSource)
        .store()
        .load()
        .then((rows) => items.push(...(rows as EstimateLineItem[])));

      expect(items).toEqual(newAssemblyItems);
    });

    it('should not reload grid store when assembly items have not been changed or they are not defined', () => {
      const assemblyItems = [
        {
          id: '1',
          itemDescription: 'item-a',
          assemblyItemQuantity: 10,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 2,
        },
        {
          id: '2',
          itemDescription: 'item-b',
          assemblyItemQuantity: 20,
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 3,
        },
      ];

      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = assemblyItems as any;
      fixture.detectChanges();

      const newChanges: SimpleChanges = {
        assemblyItems: {
          currentValue: assemblyItems,
          firstChange: null,
          previousValue: assemblyItems,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.gridOptions.dataSource).toBeDefined();
      expect((component.gridOptions.dataSource as DataSource).store()).toBeDefined();
      expect((component.gridOptions.dataSource as DataSource).store().key()).toEqual('id');

      const items = [];
      (component.gridOptions.dataSource as DataSource)
        .store()
        .load()
        .then((rows) => items.push(...(rows as EstimateLineItem[])));

      expect(items).toEqual(assemblyItems);
    });
  });

  it('onToolbarPreparing should set id and class for toolbar', () => {
    const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event = {
      toolbarOptions: {
        elementAttr: null,
      },
    } as any;

    component.gridOptions.onToolbarPreparing(event);

    expect(event.toolbarOptions.elementAttr.id).toEqual('assemblyItemsGridToolbar');
    expect(event.toolbarOptions.elementAttr.class).toEqual('mep-toolbar-compact');
  });

  describe('delete assembly', () => {
    it('should be disabled if no rows are selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;
      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(expected).toEqual(true);
    });

    it('should be disabled when one row is selected while list has more than one item and annotation has been started', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;
      component.isDrawingItems = true;

      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected while list has more than one item', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;

      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(false);
    });

    it('should NOT be enabled if one row is selected while list has only one item', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }] as any;

      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(expected).toEqual(true);
    });

    it('should provide a translated tooltip of deleteAssemblyItem while list has more than one item and one is selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.assemblyDetails.deleteAssemblyItem');
    });

    it('should provide a translated tooltip of selectRowToDelete while list has more than one item and no row is selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.assemblyDetails.selectRowToDelete');
    });

    it('should provide a translated tooltip of listCannotBeEmpty while list has only one item and any row is selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }] as any;
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.assemblyDetails.listCannotBeEmpty');
    });

    it('should call deleteAssembly() on the delete assembly button click', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      spyOn(component, 'deleteAssembly');
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.deleteAssembly).toHaveBeenCalled();
    });

    it('should deleteRow and deselect row on confirming delete action', fakeAsync(() => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;

      const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.mepGrid = {
        dxGrid: {
          instance: {
            deselectAll: jasmine.createSpy('deselectAll'),
            deleteRow: jasmine.createSpy('deleteRow'),
          } as any,
        } as any,
      } as any;

      component.selectedRowIndex = 0;
      const gridInstance = component.mepGrid.dxGrid.instance;

      component.deleteAssembly();

      expect(gridInstance.deselectAll).toHaveBeenCalledTimes(1);
      expect(gridInstance.deleteRow).toHaveBeenCalledWith(0);
    }));

    it('should deleteRow and deselect all rows if dialogResult is false', async () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyItems = [{ id: '1' }, { id: '2' }] as any;

      const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      component.mepGrid = {
        dxGrid: {
          instance: {
            deselectAll: jasmine.createSpy('deselectAll'),
            deleteRow: jasmine.createSpy('deleteRow'),
          } as any,
        } as any,
      } as any;

      component.selectedRowIndex = 0;
      const gridInstance = component.mepGrid.dxGrid.instance;

      component.deleteAssembly();
      await fixture.whenStable();

      expect(gridInstance.deselectAll).not.toHaveBeenCalled();
      expect(gridInstance.deleteRow).not.toHaveBeenCalled();
    });

    [
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Count },
          { id: '2', measureType: ItemMeasureType.Count },
        ],
        currentAssemblyType: AssemblyType.Count,
        deletedItem: { id: '3', measureType: ItemMeasureType.Count } as EstimateLineItem,
        expectedAssemblyType: null,
        resetAssemblyType: false,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Length },
          { id: '2', measureType: ItemMeasureType.Length },
        ],
        currentAssemblyType: AssemblyType.Length,
        deletedItem: { id: '3', measureType: ItemMeasureType.Length } as EstimateLineItem,
        expectedAssemblyType: null,
        resetAssemblyType: false,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Length },
          { id: '2', measureType: ItemMeasureType.Count },
        ],
        currentAssemblyType: AssemblyType.LengthAndCount,
        deletedItem: { id: '3', measureType: ItemMeasureType.Count } as EstimateLineItem,
        expectedAssemblyType: null,
        resetAssemblyType: false,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Count },
          { id: '2', measureType: ItemMeasureType.Count },
        ],
        currentAssemblyType: AssemblyType.LengthAndCount,
        deletedItem: { id: '3', measureType: ItemMeasureType.Length } as EstimateLineItem,
        expectedAssemblyType: AssemblyType.Count,
        resetAssemblyType: false,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Length },
          { id: '2', measureType: ItemMeasureType.Length },
        ],
        currentAssemblyType: AssemblyType.LengthAndCount,
        deletedItem: { id: '3', measureType: ItemMeasureType.Count } as EstimateLineItem,
        expectedAssemblyType: AssemblyType.Length,
        resetAssemblyType: false,
      },
    ].forEach((testCase) => {
      it('should emit deleteItemClicked with the line item and assembly type on onRowRemoved event', () => {
        const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
        const component = fixture.componentInstance;
        component.assemblyType = testCase.currentAssemblyType;
        fixture.detectChanges();

        const spyDeleteItemClicked = spyOn(component.deleteItemClicked, 'emit');

        const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
        spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

        component.mepGrid = {
          dxGrid: {
            instance: {
              getDataSource() {
                return {
                  items() {
                    return testCase.gridItems;
                  },
                } as any;
              },
            } as any,
          } as any,
        } as any;

        component.onRowRemoved({ data: testCase.deletedItem });

        expect(spyDeleteItemClicked).toHaveBeenCalledWith({
          assemblyItem: testCase.deletedItem as EstimateLineItem,
          assemblyType: testCase.expectedAssemblyType,
        });
        expect(component.resetAssemblyType).toEqual(testCase.resetAssemblyType);
      });
    });
  });

  describe('add assembly', () => {
    it('should display the add assembly button in the toolbar', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.isDrawingItems = false;
      fixture.detectChanges();

      component.mepGrid = {
        dxGrid: {
          instance: {
            option() {},
            columnOption: jasmine.createSpy('columnOption'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              store: jasmine.createSpy('store').and.returnValue({
                push: jasmine.createSpy('push'),
              }),
            }),
            getVisibleColumns: jasmine
              .createSpy('getVisibleColumns')
              .and.returnValue([{ name: 'measureType', cssClass: 'css-class' }]),
          } as any,
        } as any,
      } as any;

      expect(component.gridOptions.toolbarOptions.items).toEqual(
        jasmine.arrayContaining([jasmine.objectContaining({ template: 'addAction' })])
      );
    });

    it('should provide a translated tooltip for the add assembly button', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine.createSpy('translate').and.callThrough();
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.callFake((key) => (key === 'estimateTakeoffFeature.assemblyDetails.addAssemblyItem' ? 'translated' : ''));

      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items).toEqual(
        jasmine.arrayContaining([jasmine.objectContaining({ tooltipText: 'translated' })])
      );
    });

    it('should emit an add assembly event when the add assembly button is clicked', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      const addItemClickedSpy = spyOn(component.addItemClicked, 'emit');
      fixture.detectChanges();

      const configuredAddAction = component.gridOptions.toolbarOptions.items.find(
        (item) => item.template === 'addAction'
      );
      configuredAddAction.itemClicked(undefined);

      expect(addItemClickedSpy).toHaveBeenCalled();
    });
  });

  describe('onRowUpdated', () => {
    it('should emit assemblyItemChanged with the assembly item and assemblyType when resetAssemblyType is true', () => {
      const event = {
        data: { id: '1' },
      };
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.assemblyType = AssemblyType.Count;
      component.resetAssemblyType = true;
      fixture.detectChanges();

      const spyAssemblyItemChanged = spyOn(component.assemblyItemChanged, 'emit');

      component.onRowUpdated(event);

      expect(spyAssemblyItemChanged).toHaveBeenCalledWith({
        assemblyItem: event.data as EstimateLineItem,
        assemblyType: component.assemblyType,
      });
      expect(spyAssemblyItemChanged).toHaveBeenCalledTimes(1);
    });

    it('should emit assemblyItemChanged with the assembly item and assemblyType as null when resetAssemblyType is false', () => {
      const event = {
        data: {},
      };
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.resetAssemblyType = false;
      fixture.detectChanges();

      const spyAssemblyItemChanged = spyOn(component.assemblyItemChanged, 'emit');

      component.onRowUpdated(event);

      expect(spyAssemblyItemChanged).toHaveBeenCalledWith({
        assemblyItem: event.data as EstimateLineItem,
        assemblyType: null,
      });
      expect(spyAssemblyItemChanged).toHaveBeenCalledTimes(1);
    });

    it('should set resetAssemblyType as false when it is initially true', () => {
      const event = {
        data: {},
      };
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.resetAssemblyType = true;
      fixture.detectChanges();

      component.onRowUpdated(event);

      expect(component.resetAssemblyType).toEqual(false);
    });
  });

  describe('onRowUpdating', () => {
    it("should set quantityManuallyChanged as true on event's oldData", () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { newData: { assemblyItemQuantity: 5 }, oldData: {} } as any;
      component.onRowUpdating(event);

      expect((event as any).oldData.quantityManuallyChanged).toBe(true);
    });

    it("should set assemblyItemFrequencyManuallyChanged as true on event's oldData", () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { newData: { assemblyItemFrequency: 10 }, oldData: {} };
      component.onRowUpdating(event);

      expect((event as any).oldData.assemblyItemFrequencyManuallyChanged).toBe(true);
    });

    [
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Count },
          { id: '2', measureType: ItemMeasureType.Count },
        ],
        currentAssemblyType: AssemblyType.Count,
        updatedItem: { id: '2', measureType: ItemMeasureType.Count },
        expectedAssemblyType: AssemblyType.Count,
        resetAssemblyType: false,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Length },
          { id: '2', measureType: ItemMeasureType.Length },
        ],
        currentAssemblyType: AssemblyType.Length,
        updatedItem: { id: '2', measureType: ItemMeasureType.Length },
        expectedAssemblyType: AssemblyType.Length,
        resetAssemblyType: false,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Length },
          { id: '2', measureType: ItemMeasureType.Count },
        ],
        currentAssemblyType: AssemblyType.LengthAndCount,
        updatedItem: { id: '2', measureType: ItemMeasureType.Length },
        expectedAssemblyType: AssemblyType.Length,
        resetAssemblyType: true,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Count },
          { id: '2', measureType: ItemMeasureType.Length },
        ],
        currentAssemblyType: AssemblyType.LengthAndCount,
        updatedItem: { id: '2', measureType: ItemMeasureType.Count },
        expectedAssemblyType: AssemblyType.Count,
        resetAssemblyType: true,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Length },
          { id: '2', measureType: ItemMeasureType.Length },
        ],
        currentAssemblyType: AssemblyType.Length,
        updatedItem: { id: '2', measureType: ItemMeasureType.Count },
        expectedAssemblyType: AssemblyType.LengthAndCount,
        resetAssemblyType: true,
      },
      {
        gridItems: <EstimateLineItem[]>[
          { id: '1', measureType: ItemMeasureType.Count },
          { id: '2', measureType: ItemMeasureType.Count },
        ],
        currentAssemblyType: AssemblyType.Count,
        updatedItem: { id: '2', measureType: ItemMeasureType.Length },
        expectedAssemblyType: AssemblyType.LengthAndCount,
        resetAssemblyType: true,
      },
    ].forEach((testCase) => {
      it('should set assemblyType when measureType changes and resetAssemblyType is true', () => {
        const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
        const component = fixture.componentInstance;
        component.assemblyItems = testCase.gridItems;
        component.assemblyType = testCase.currentAssemblyType;
        fixture.detectChanges();

        const event = { newData: testCase.updatedItem, oldData: testCase.gridItems[1] };
        component.onRowUpdating(event);

        expect(component.assemblyType).toEqual(testCase.expectedAssemblyType);
        expect(component.resetAssemblyType).toEqual(testCase.resetAssemblyType);
      });
    });
  });

  describe('onSelectionChanged', () => {
    it('should set selectedRowIndex', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedSelectedRowIndex = 1;
      component.mepGrid = {
        dxGrid: {
          instance: {
            getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(expectedSelectedRowIndex),
          } as any,
        } as any,
      } as any;

      component.onSelectionChanged({
        selectedRowsData: [{ id: 'id1' } as any],
        selectedRowKeys: ['id1'],
      } as any);

      expect(component.selectedRowIndex).toEqual(expectedSelectedRowIndex);
    });
  });
});
