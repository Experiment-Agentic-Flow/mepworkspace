import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';

import { AssemblyItemsGridComponent } from './assembly-items-grid.component';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { AssemblyItemsFacade, AssemblyTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { skip } from 'rxjs/operators';

describe('AssemblyItemsGridComponent', () => {
  let component: AssemblyItemsGridComponent;
  let fixture: ComponentFixture<AssemblyItemsGridComponent>;

  const assemblyItemsSubject = new BehaviorSubject<ContentItem[]>([
    {
      itemId: 'item1',
      catalog: Catalog.Assemblies,
      itemDescription: 'test1',
      quantity: 1,
      measureType: ItemMeasureType.Count,
      catalogNumber: 'cat1',
      laborHours: 0,
      manufacturerName: 'manu1',
      priceQuantity: 1,
      laborQuantity: 1,
      size: 'M',
      unitPrice: 1,
      priceLaborUnitMeasure: 'M',
    },
  ]);

  const assemblyItemsFacadeStub = MockService(AssemblyItemsFacade, {
    assemblyItems$: assemblyItemsSubject.asObservable(),
  });

  const assemblyTakeoffDetailFacadeStub = MockService(AssemblyTakeoffDetailFacade, {
    assemblyType$: of(AssemblyType.Count),
    assemblyCount$: of(0),
    assemblyLength$: of(0),
    assemblyItems$: of([])
  });

  const sharedTakeoffFacadeStub = MockService(SharedTakeoffFacade, {
    measureReadOnly$: of(false),
  });

  const assemblyItemsGridDefinitionStub = <AssemblyItemsGridDefinition>{
    itemDescription: { dataField: 'itemDescription' },
    sizeString: { dataField: 'size' },
    base: { dataField: 'measureType' },
    howMany: { dataField: 'assemblyItemQuantity' },
    howOften: { dataField: 'assemblyItemFrequency' },
    totalQuantity: { dataField: 'quantity' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [AssemblyItemsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: AssemblyItemsFacade, useFactory: () => assemblyItemsFacadeStub },
        { provide: AssemblyTakeoffDetailFacade, useFactory: () => assemblyTakeoffDetailFacadeStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacadeStub },
        {
          provide: AssemblyItemsGridDefinition,
          useFactory: () => assemblyItemsGridDefinitionStub,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepDialogService, useFactory: () => MockService(MepDialogService) },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Delete icon clicked', () => {
    it('should call deleteSelectedAssemblyItem() on the delete assembly button click', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);
      spyOn(component, 'deleteSelectedAssemblyItem').and.returnValue(null);
      component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

      expect(component.deleteSelectedAssemblyItem).toHaveBeenCalled();
    });
  });

  describe('Add icon clicked', () => {
    it('should emit addItemClicked on the add assembly button click', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);

      fixture.detectChanges();

      spyOn(component.addItemClicked, 'emit').and.returnValue(null);
      component.gridOptions.toolbarOptions.items[1].itemClicked(undefined);

      expect(component.addItemClicked.emit).toHaveBeenCalled();
    });
  });


  describe('deleteSelectedAssemblyItem', () => {
    it('should deleteRow on confirming delete action and the disable the delete button on confirm', fakeAsync(() => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'assemblyItemDeleted').and.returnValue(null);
      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);


      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.deleteSelectedAssemblyItem('1234');

      expect(assemblyItemsFacade.assemblyItemDeleted).toHaveBeenCalledWith('1234');
      expect(emits[0]).toEqual(true);
    }));

    it('should not deleteRow if confirmation dialog is cancelled', fakeAsync(() => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'assemblyItemDeleted').and.returnValue(null);
      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      fixture.detectChanges();

      component.deleteSelectedAssemblyItem('1234');

      expect(assemblyItemsFacade.assemblyItemDeleted).not.toHaveBeenCalled();
    }));

    it('should not deleteRow if user cancels confermation', fakeAsync(() => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'assemblyItemDeleted').and.returnValue(null);
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const dialog = TestBed.inject(MepDialogService);
      spyOn(dialog, 'deleteConfirmation').and.returnValue({afterClosed$: of(false)});

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      fixture.detectChanges();

      component.deleteSelectedAssemblyItem('1234');

      expect(assemblyItemsFacade.assemblyItemDeleted).not.toHaveBeenCalled();
    }));

    it('should enable the delete icon if a row selected and more than one row in the grid', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toEqual(false);
    });
    it('should disable the delete icon if no row selected', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(emits[0]).toEqual(true);
    });
    it('should disable the delete icon if only one row in the grid', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }]);
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }]} as any);

      expect(emits[0]).toEqual(true);
    });
  });

  describe('onSelectionChanged', () => {
    it('should emit the selected row', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();


      const emits = [];
      component.selectedRow$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toEqual({ id: '1' });
    });

    it('should emit undefined if no row selected', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();


      const emits = [];
      component.selectedRow$.pipe(skip(1)).subscribe((disabled) => emits.push(disabled));
      component.onSelectionChanged({selectedRowData:[]});

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('configureDeleteTooltipText()', () => {
    it('should provide a translated tooltip of deleteAssemblyItem while list has more than one item and one is selected', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }, { id: '3' }]);

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.pipe(skip(1)).subscribe((text) => emits.push(text));

      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toEqual('en.assembliesTakeoffFeature.assemblyItems.deleteAssemblyItem');

    });

    it('should provide a translated tooltip of selectRowToDelete while list has more than one item and no row is selected', () => {
      assemblyItemsSubject.next(<any>[{ id: '1' }, { id: '2' }]);
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();

      const emits = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.pipe(skip(1)).subscribe((text) => emits.push(text));
      component.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(emits[0]).toEqual('en.assembliesTakeoffFeature.assemblyItems.toDeleteAnItemSelectARowFirst');
    });

    it('should provide a translated tooltip of listCannotBeEmpty while list has only one item and any row is selected', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      assemblyItemsSubject.next(<any>[{ id: '1' }]);
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const dxGridMock = {
        instance: {
          getVisibleColumns: () => {
            return [{ name: 'measureType' }];
          },
          columnOption: () => {},
        },
        dataSource: [],
      };

      component.mepGrid.dxGrid = dxGridMock as any;

      component.ngOnInit();


      const emits = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.pipe(skip(1)).subscribe((text) => emits.push(text));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(emits[0]).toContain('en.assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty');
    });
  });

  it('should set grid columns', () => {
    TestBed.inject(AssemblyTakeoffDetailFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.columns).toBeTruthy();
    expect(component.gridOptions.columns.length).toBe(6);
    expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
    expect(component.gridOptions.columns[1].dataField).toEqual('size');
    expect(component.gridOptions.columns[2].dataField).toEqual('measureType');
    expect(component.gridOptions.columns[3].dataField).toEqual('assemblyItemQuantity');
    expect(component.gridOptions.columns[4].dataField).toEqual('assemblyItemFrequency');
    expect(component.gridOptions.columns[5].dataField).toEqual('quantity');
  });

  it('should configure gridOptions', () => {
    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => {
      if (key === 'assembliesTakeoffFeature.assemblyItems.noItems') {
        return 'No assembly items found.' as any;
      }
      return '' as any;
    });
    TestBed.inject(AssemblyTakeoffDetailFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.noDataText).toEqual('No assembly items found.');
    expect(component.gridOptions.selection.showRowSelector).toEqual(true);
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    expect(component.gridOptions.allowColumnReordering).toEqual(false);
    expect(component.gridOptions.onToolbarPreparing).toBeDefined();
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
  });

  it('should set the dataSource with changes to asssemblyItems', () => {
    TestBed.inject(AssemblyTakeoffDetailFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const dxGridMock = {
      instance: {
        getVisibleColumns: () => {
          return [{ name: 'measureType' }];
        },
        columnOption: () => {},
      },
      dataSource: [],
    };

    component.mepGrid.dxGrid = dxGridMock as any;

    component.ngOnInit();

    assemblyItemsSubject.next([
      {
        itemId: 'item1',
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
        measureType: ItemMeasureType.Count,
        catalogNumber: 'cat1',
        laborHours: 0,
        manufacturerName: 'manu1',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'M',
        unitPrice: 1,
        priceLaborUnitMeasure: 'M',
      },
    ]);

    expect((component.mepGrid.dxGrid.dataSource)).toEqual([
      {
        itemId: 'item1',
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
        measureType: ItemMeasureType.Count,
        catalogNumber: 'cat1',
        laborHours: 0,
        manufacturerName: 'manu1',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'M',
        unitPrice: 1,
        priceLaborUnitMeasure: 'M',
      },
    ]);
  });

  it('should disable editing for `base` column when annotation has been started', async () => {
    const measureTypeSubject = new BehaviorSubject(undefined);
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.measureReadOnly$ = measureTypeSubject.asObservable();
    TestBed.inject(AssemblyTakeoffDetailFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenRenderingDone();

    const dxGridMock = {
      instance: {
        getVisibleColumns: () => {
          return [{ name: 'measureType' }];
        },
        columnOption: jasmine.createSpy('columnOption'),
      },
    };

    component.mepGrid.dxGrid = dxGridMock as any;

    measureTypeSubject.next(true);

    expect((component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)).toEqual([
      'measureType',
      'allowEditing',
      false,
    ]);

    expect((component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)).toEqual([
      'measureType',
      'cssClass',
      'read-only-cell',
    ]);
  });

  it('should not disable editing for `base` column without an annotation', async () => {
    const measureTypeSubject = new BehaviorSubject(undefined);
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.measureReadOnly$ = measureTypeSubject.asObservable();
    TestBed.inject(AssemblyTakeoffDetailFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenRenderingDone();

    const dxGridMock = {
      instance: {
        getVisibleColumns: () => {
          return [{ name: 'measureType' }];
        },
        columnOption: jasmine.createSpy('columnOption'),
      },
    };

    component.mepGrid.dxGrid = dxGridMock as any;

    measureTypeSubject.next(false);

    expect((component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)).toEqual([
      'measureType',
      'allowEditing',
      true,
    ]);
  });

  it('should not disable editing for `base` column when column does not exist', async () => {
    const measureTypeSubject = new BehaviorSubject(false);
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.measureReadOnly$ = measureTypeSubject.asObservable();
    TestBed.inject(AssemblyTakeoffDetailFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenRenderingDone();

    const dxGridMock = {
      instance: {
        getVisibleColumns: () => [],
        columnOption: jasmine.createSpy('columnOption'),
      },
    };

    component.mepGrid.dxGrid = dxGridMock as any;

    measureTypeSubject.next(true);

    expect(component.mepGrid.dxGrid.instance.columnOption as jasmine.Spy).not.toHaveBeenCalled();
  });

  it('should disable delete item button in the toolbar when annotation has been started', () => {
    TestBed.inject(AssemblyTakeoffDetailFacade);
    const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.measureReadOnly$ = of(true);

    component.ngOnInit();

    let expected: boolean;
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));

    expect(expected).toEqual(true);
  });

  describe('onToolbarPreparing', () => {
    it('should set values on the calling event', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;

      const mockEvent = {
        toolbarOptions: { elementAttr: null },
      };

      component.onToolbarPreparing(mockEvent);

      expect(mockEvent.toolbarOptions.elementAttr).toEqual({
        id: 'assemblyItemsGridToolbar',
        class: 'mep-toolbar-compact',
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('onSaving', () => {
    it('should call itemsCountChanged if an items quantity is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemsCountChanged');

      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { quantity: 5 }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemsCountChanged).toHaveBeenCalledWith('1', 5);
    });

    it('should call itemsCountChanged if an items quantity is changed to zero', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemsCountChanged');

      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { quantity: 0 }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemsCountChanged).toHaveBeenCalledWith('1', 0);
    });

    it('should call itemsFrequencyChange if an items assemblyItemFrequency is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemsFrequencyChanged');

      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { assemblyItemFrequency: 10 }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemsFrequencyChanged).toHaveBeenCalledWith('1', 10);
    });

    it('should call itemsFrequencyChange if an items assemblyItemFrequency is changed to Zero', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemsFrequencyChanged');

      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { assemblyItemFrequency: 0 }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemsFrequencyChanged).toHaveBeenCalledWith('1', 0);
    });

    it('should call measureTypeChanged if an items measureType is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'measureTypeChanged');

      TestBed.inject(AssemblyTakeoffDetailFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { measureType: ItemMeasureType.Count }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.measureTypeChanged).toHaveBeenCalledWith('1', ItemMeasureType.Count);
    });
  });
});
