import { AssemblyLengthCountDetailsComponent } from './assembly-length-count-details.component';
import { AssemblyLengthCountItemsGridDefinition } from './configuration/assembly-length-count-items-grid-column-definition';
import { AssemblyType, Catalog, ContentItem, EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { defaultAddToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyCalculationService } from '@hcworkspace/hcui/estimate-takeoff/data-access';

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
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
        { provide: ConfirmationDialog, useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation() {} }) },
        { provide: AssemblyCalculationService, useValue: assemblyCalculationServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should leave the assembly details storage key undefined when a user Id is NOT configured', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.assemblyDetailsStorageKey).toEqual(undefined);
  });

  it('should build the assembly details storage key when a user Id is configured', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    component.userId = 'test-user-id';
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.assemblyDetailsStorageKey).toEqual('assembly-details-accordion-test-user-id');
  });

  it('should set grid columns', () => {
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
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
        return <any>'No assembly items found.';
      }

      return <any>'';
    });
    fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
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

  describe('ngOnChanges', () => {
    it('should set the gridOptions dataSource', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.assemblyItems).toBeUndefined();

      const inputAssemblyItems = [
        <ContentItem>{
          catalog: Catalog.Assemblies,
          itemDescription: 'test1',
          quantity: 1,
          measureType: ItemMeasureType.Count,
        },
        <ContentItem>{
          catalog: Catalog.Assemblies,
          itemDescription: 'test2',
          quantity: 2,
          measureType: ItemMeasureType.Count,
        },
      ];
      const newChanges: SimpleChanges = {
        assemblyItems: {
          currentValue: inputAssemblyItems,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.gridOptions.dataSource).toEqual(inputAssemblyItems);
    });

    it('should recalculate the assembly item total by calling calculateTotal', () => {
      const assemblyCalculationService:AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      const calculateTotalSpy = spyOn(assemblyCalculationService, 'calculateTotal').and.returnValues(25, 20);
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.lengthQuantity = 5;
      component.countQuantity = 2;
      component.deselectRow = of(false);
      fixture.detectChanges();
      component.assemblyItems = <any>[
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
      ];
      component.ngOnChanges({
        assemblyItems: new SimpleChange([], component.assemblyItems, true),
      });

      component.ngOnChanges({
        assemblyQuantity: new SimpleChange(0, component.lengthQuantity, true),
      });
      const calculateTotalQuantity = component.gridOptions.columns.find((c) => c.dataField === 'quantity').calculateCellValue;

      const rowTotals = [];
      (component.gridOptions.dataSource as []).forEach((assemblyItemRow) => {
        rowTotals.push(calculateTotalQuantity(assemblyItemRow));
        expect(calculateTotalSpy).toHaveBeenCalledWith(assemblyItemRow, component.lengthQuantity, component.countQuantity);
      });

      expect(rowTotals[0]).toEqual(25);
      expect(rowTotals[1]).toEqual(20);
    });

    it('should calculate the assembly item total as 0 when there is no quantity defined', () => {
      const assemblyCalculationService:AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      spyOn(assemblyCalculationService, 'calculateTotal').and.returnValues(0, 0);
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.lengthQuantity = undefined;
      component.countQuantity = undefined;
      component.deselectRow = of(false);
      fixture.detectChanges();
      component.assemblyItems = <any>[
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
      ];
      component.ngOnChanges({
        assemblyItems: new SimpleChange([], component.assemblyItems, true),
      });

      const calculateTotalQuantity = component.gridOptions.columns.find((c) => c.dataField === 'quantity').calculateCellValue;

      const rowTotals = [];
      (component.gridOptions.dataSource as []).forEach((assemblyItemRow) => {
        rowTotals.push(calculateTotalQuantity(assemblyItemRow));
      });

      expect(rowTotals[0]).toEqual(0);
      expect(rowTotals[1]).toEqual(0);
    });

    [undefined, { assemblyItems: undefined }].forEach((testCase) => {
      it(`should not
     the gridOptions dataSource when the "changes" are undefined`, () => {
        fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
        component = fixture.componentInstance;
        component.assemblyItems = undefined;
        component.deselectRow = of(false);
        fixture.detectChanges();
        component.ngOnChanges(testCase);

        expect(component.gridOptions.dataSource).toEqual([]);
        expect(component.assemblyItems).toBeUndefined();
      });
    });

    it('should emit assemblyTypeChanged', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.deselectRow = of(false);
      fixture.detectChanges();

      const inputAssemblyItems = [
        <ContentItem>{
          catalog: Catalog.Assemblies,
          itemDescription: 'test1',
          quantity: 1,
          measureType: ItemMeasureType.Length,
        },
        <ContentItem>{
          catalog: Catalog.Assemblies,
          itemDescription: 'test2',
          quantity: 2,
          measureType: ItemMeasureType.Length,
        },
      ];
      const newChanges: SimpleChanges = {
        assemblyItems: {
          currentValue: inputAssemblyItems,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };
      const spyAssemblyTypeChanged = spyOn(component.assemblyTypeChanged, 'emit');

      component.ngOnChanges(newChanges);

      expect(spyAssemblyTypeChanged).toHaveBeenCalledWith(AssemblyType.Length);
      expect(spyAssemblyTypeChanged).toHaveBeenCalledTimes(1);
    });
  });

  it('should deselect the row when deselectRow is configured and emits true', () => {
    const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    const component = fixture.componentInstance;
    component.gridOptions.dataSource = <any>[{}, {}];
    component.deselectRow = of(true);
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  it('should NOT deselect the row when deselectRow is not configured', () => {
    const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    const component = fixture.componentInstance;
    component.gridOptions.dataSource = <any>[{}, {}];
    component.deselectRow = undefined;
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).not.toHaveBeenCalled();
  });

  it('onToolbarPreparing should set id and class for toolbar', () => {
    const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event = <any>{
      toolbarOptions: {
        elementAttr: null,
      },
    };

    component.gridOptions.onToolbarPreparing(event);

    expect(event.toolbarOptions.elementAttr.id).toEqual('assemblyItemsGridToolbar');
    expect(event.toolbarOptions.elementAttr.class).toEqual('mep-toolbar-compact');
  });

  describe('delete assembly', () => {
    it('should be disabled if no rows are selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      component.deselectRow = of(false);
      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(expected).toEqual(true);
    });

    it('should be enabled if one row is selected while list has more than one item', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      component.deselectRow = of(false);

      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toEqual(false);
    });

    it('should NOT be enabled if one row is selected while list has only one item', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}];
      component.deselectRow = of(false);

      fixture.detectChanges();

      let expected: boolean;
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toEqual(true);
    });

    it('should provide a translated tooltip of deleteAssemblyItem while list has more than one item and one is selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      component.deselectRow = of(false);

      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.assemblyDetails.deleteAssemblyItem');
    });

    it('should provide a translated tooltip of selectRowToDelete while list has more than one item and no row is selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      component.deselectRow = of(false);

      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.assemblyDetails.selectRowToDelete');
    });

    it('should provide a translated tooltip of listCannotBeEmpty while list has only one item and any row is selected', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}];
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      component.deselectRow = of(false);

      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.assemblyDetails.listCannotBeEmpty');
    });

    it('should call deleteAssembly() on the delete assembly button click', () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      component.deselectRow = of(false);

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });
      spyOn(component, 'deleteAssembly');
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.deleteAssembly).toHaveBeenCalledWith({ id: '1' });
    });

    it('should emit deleteItemClicked and deselect row on confirming delete action', fakeAsync(() => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      const spyDeleteItemClicked = spyOn(component.deleteItemClicked, 'emit');
      component.deselectRow = of(false);

      const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
      const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

      component.deleteAssembly({ id: '1' } as EstimateLineItem);
      tick();

      expect(spyDeleteItemClicked).toHaveBeenCalledWith({ id: '1' } as EstimateLineItem);
      expect(deselectSpy).toHaveBeenCalledTimes(1);
    }));

    it('should not emit deleteItemClicked and deselect all rows if dialogResult is false', async () => {
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      const spyDeleteItemClicked = spyOn(component.deleteItemClicked, 'emit');
      component.deselectRow = of(false);

      const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const deselectAllSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      fixture.detectChanges();

      component.deleteAssembly(<any>{ id: 'test' });

      await fixture.whenStable();

      expect(spyDeleteItemClicked).not.toHaveBeenCalledWith(<any>{ id: 'test' });
      expect(deselectAllSpy).not.toHaveBeenCalled();
    });
  });

  describe('add assembly', () => {
    it('should display the add assembly button in the toolbar', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items).toEqual(
        jasmine.arrayContaining([jasmine.objectContaining({ ...defaultAddToolbarItem })])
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
      component.deselectRow = of(false);
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items).toEqual(
        jasmine.arrayContaining([jasmine.objectContaining({ tooltipText: 'translated' })])
      );
    });

    it('should emit an add assembly event when the add assembly button is clicked', () => {
      fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      component = fixture.componentInstance;
      const addItemClickedSpy = spyOn(component.addItemClicked, 'emit');
      component.deselectRow = of(false);
      fixture.detectChanges();

      const configuredAddAction = component.gridOptions.toolbarOptions.items.find(
        (item) => item.template === 'addAction'
      );
      configuredAddAction.itemClicked(undefined);

      expect(addItemClickedSpy).toHaveBeenCalled();
    });
  });

  describe('onRowUpdated', () => {
    it('should emit assemblyItemChanged', () => {
      const event = {
        data: {},
      };
      const fixture = TestBed.createComponent(AssemblyLengthCountDetailsComponent);
      const component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>[{}, {}];
      const spyAssemblyItemChanged = spyOn(component.assemblyItemChanged, 'emit');

      component.onRowUpdated(event);

      expect(spyAssemblyItemChanged).toHaveBeenCalledWith(event.data);
      expect(spyAssemblyItemChanged).toHaveBeenCalledTimes(1);
    });
  });

  describe('onRowUpdating', () => {
    it("should set quantityManuallyChanged as true on event's oldData", () => {
      const event = <any>{ newData: { quantity: 5 }, oldData: {} };
      component.onRowUpdating(event);

      expect((<any>event).oldData.quantityManuallyChanged).toBe(true);
    });

    it("should set assemblyItemFrequencyManuallyChanged as true on event's oldData", () => {
      const event = { newData: { assemblyItemFrequency: 10 }, oldData: {} };
      component.onRowUpdating(event);

      expect((<any>event).oldData.assemblyItemFrequencyManuallyChanged).toBe(true);
    });
  });
});
