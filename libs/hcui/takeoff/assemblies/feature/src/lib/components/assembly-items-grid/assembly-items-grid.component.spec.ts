import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AssemblyType, CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { skip } from 'rxjs/operators';
import { AssemblyItemsGridComponent } from './assembly-items-grid.component';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { TakeoffAssembliesFeatureStateServiceInterface as StateService } from '../../application-services/state.service';

describe('AssemblyItemsGridComponent', () => {
  let component: AssemblyItemsGridComponent;
  let fixture: ComponentFixture<AssemblyItemsGridComponent>;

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

  const itemsFacadeStub = MockService(AssemblyItemsFacade, {
    assemblyItems$: assemblyItemsSubject.asObservable(),
  });

  const assemblyFacadeStub = MockService(AssemblyFacade, {
    assemblyType$: assemblyTypeSubject.asObservable(),
  });

  const coreTakeoffFacadeStub = MockService(CoreTakeoffFacade, {
    takeoffStarted$: of({} as any),
    activeTakeoff$: of({} as any),
  });

  const stateServiceStub = {
    get featureAssemblyItemsEnhancements$() {
      return of(false);
    },
  };

  const assemblyItemsGridDefinitionStub = <AssemblyItemsGridDefinition>{
    itemDescription: { dataField: 'itemDescription' },
    sizeString: { dataField: 'size' },
    base: { dataField: 'measureType' },
    baseNew: { dataField: 'calculationBase' },
    howMany: { dataField: 'quantity' },
    howOften: { dataField: 'frequency' },
    totalQuantity: { dataField: 'totalQuantity' },
    setAllowedBaseValuesToCountAndAbsolute: () => {},
    setAllowedBaseValuesToLengthAndAbsolute: () => {},
    setAllowedBaseValuesToDefault: () => {},
  };

  beforeEach(async () => {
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
      ],
      declarations: [AssemblyItemsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: AssemblyFacade, useFactory: () => assemblyFacadeStub },
        { provide: AssemblyItemsFacade, useFactory: () => itemsFacadeStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacadeStub },
        {
          provide: AssemblyItemsGridDefinition,
          useFactory: () => assemblyItemsGridDefinitionStub,
        },
        { provide: MepDialogService, useFactory: () => MockService(MepDialogService) },
        { provide: StateService, useFactory: () => stateServiceStub },  
      ],
    })
      .overrideComponent(AssemblyItemsGridComponent, {
        set: {
          providers: [
            {
              provide: AssemblyItemsFacade,
              useFactory: () => itemsFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Delete icon clicked', () => {
    it('should call deleteSelectedAssemblyItem() on the delete assembly button click', () => {
      TestBed.inject(AssemblyItemsFacade);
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
      TestBed.inject(AssemblyItemsFacade);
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
      spyOn(assemblyItemsFacade, 'itemDeleted').and.returnValue(null);
      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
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
      spyOn(assemblyItemsFacade, 'itemDeleted').and.returnValue(null);
      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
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
      spyOn(assemblyItemsFacade, 'itemDeleted').and.returnValue(null);
      TestBed.inject(AssemblyItemsFacade);
      const dialog = TestBed.inject(MepDialogService);
      spyOn(dialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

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
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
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

  it('should set grid columns', () => {
    TestBed.inject(AssemblyItemsFacade);
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.columns).toBeTruthy();
    expect(component.gridOptions.columns.length).toBe(6);
    expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
    expect(component.gridOptions.columns[1].dataField).toEqual('size');
    expect(component.gridOptions.columns[2].dataField).toEqual('measureType');
    expect(component.gridOptions.columns[3].dataField).toEqual('quantity');
    expect(component.gridOptions.columns[4].dataField).toEqual('frequency');
    expect(component.gridOptions.columns[5].dataField).toEqual('totalQuantity');
  });

  it('should set grid columns - enhancements ff enabled', () => {
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));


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

  it('should configure gridOptions', () => {
    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => {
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
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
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

  it('should disable delete item button in the toolbar when annotation has been started', () => {
    TestBed.inject(AssemblyItemsFacade);
    const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
    coreTakeoffFacade.isMeasureLinked$ = of(true);

    component.ngOnInit();

    let expected: boolean;
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));

    expect(expected).toEqual(true);
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      TestBed.inject(AssemblyItemsFacade);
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
      spyOn(assemblyItemsFacade, 'itemCountChanged');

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
      spyOn(assemblyItemsFacade, 'itemCountChanged');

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
      spyOn(assemblyItemsFacade, 'itemFrequencyChanged');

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
      spyOn(assemblyItemsFacade, 'itemFrequencyChanged');

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { cancel: false, changes: [{ data: { frequency: 0 }, key: { assemblyItemId: 'id1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemFrequencyChanged).toHaveBeenCalledWith('id1', 0);
    });

    it('should call measureTypeChanged if an items measureType is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemMeasureTypeChanged');

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = {
        cancel: false,
        changes: [{ data: { measureType: ItemMeasureType.Count }, key: { assemblyItemId: 'id1' } }],
      };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemMeasureTypeChanged).toHaveBeenCalledWith('id1', ItemMeasureType.Count);
    });

    it('should call itemCalculationBaseChanged if an items calculationBase is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemCalculationBaseChanged');
      TestBed.inject(AssemblyItemsFacade);

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));
      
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

  describe('onCellPrepared', () => {
    it('should add "read-only-cell" class to cell element if calculationBase is "Absolute"', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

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
            add: jasmine.createSpy('add'),
            remove: jasmine.createSpy('remove'),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).toHaveBeenCalledOnceWith('read-only-cell');
      expect(event.cellElement.classList.remove).not.toHaveBeenCalled();
    });

    it('should remove "read-only-cell" class from cell element if calculationBase is not "Absolute"', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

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
            add: jasmine.createSpy('add'),
            remove: jasmine.createSpy('remove'),
          },
        },
      };

      component.onCellPrepared(event);

      expect(event.cellElement.classList.add).not.toHaveBeenCalled();
      expect(event.cellElement.classList.remove).toHaveBeenCalledOnceWith('read-only-cell');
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

  describe('Disable editor on certain cells', () => {
    it('should call itemsCountChanged if an items quantity is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemCountChanged');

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
      spyOn(assemblyItemsFacade, 'itemCountChanged');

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
      spyOn(assemblyItemsFacade, 'itemFrequencyChanged');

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
      spyOn(assemblyItemsFacade, 'itemFrequencyChanged');

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { cancel: false, changes: [{ data: { frequency: 0 }, key: { assemblyItemId: 'id1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemFrequencyChanged).toHaveBeenCalledWith('id1', 0);
    });

    it('should call measureTypeChanged if an items measureType is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemMeasureTypeChanged');

      TestBed.inject(AssemblyItemsFacade);
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = {
        cancel: false,
        changes: [{ data: { measureType: ItemMeasureType.Count }, key: { assemblyItemId: 'id1' } }],
      };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemMeasureTypeChanged).toHaveBeenCalledWith('id1', ItemMeasureType.Count);
    });
  });

  describe('initFromAssemblyType', () => {
    [
      { assemblyType: AssemblyType.Count, isInEditMode: true },
      { assemblyType: AssemblyType.Length, isInEditMode: true },
      { assemblyType: AssemblyType.LengthAndCount, isInEditMode: true },
      { assemblyType: AssemblyType.LengthAndCount, isInEditMode: false },
    ].forEach((testCase) => {
      it('should initFromAssemblyType', () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));

        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.isInEditMode = testCase.isInEditMode;
        component.isLinked = true;

        const spyCount = spyOn(assemblyItemsGridDefinitionStub, 'setAllowedBaseValuesToCountAndAbsolute');
        const spyLength = spyOn(assemblyItemsGridDefinitionStub, 'setAllowedBaseValuesToLengthAndAbsolute');
        const spyLengthAndCount = spyOn(assemblyItemsGridDefinitionStub, 'setAllowedBaseValuesToDefault');

        component.initFromAssemblyType(testCase.assemblyType);

        if (testCase.isInEditMode) {
          if (testCase.assemblyType === AssemblyType.Count) {
            expect(spyCount).toHaveBeenCalled();
          } else if (testCase.assemblyType === AssemblyType.Length) {
            expect(spyLength).toHaveBeenCalled();
          } else {
            expect(spyLengthAndCount).toHaveBeenCalled();
          }
        } else {
          expect(spyCount).not.toHaveBeenCalled();
          expect(spyLength).not.toHaveBeenCalled();
          expect(spyLengthAndCount).not.toHaveBeenCalled();
        }
      });
    });
  });

  describe('initFromAssemblyItems', () => {
    it('should initFromAssemblyItems', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component, 'hasSingleMeasureTypeItem');

      const dxGridMock = {
        instance: {
          refresh: () => {},
        },
      };

      component.mepGrid.dxGrid = dxGridMock as any;
      component.items = [];

      component.initFromAssemblyItems([{ itemId: '123', measureType: ItemMeasureType.Count } as AssemblyItem]);

      expect(component.hasSingleMeasureTypeItem).toHaveBeenCalled();
    });

    [
      { 
        testNumber: 1, bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: true, expectedHasSingleLengthItem : true, expectedHasAllCountItems: false, expectedHasAllLengthItems : false,
      },
      { 
        testNumber: 2, bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : false, expectedHasAllCountItems: false, expectedHasAllLengthItems : true,
      },
      { 
        testNumber: 3, bases: [CalculationBaseType.Length, CalculationBaseType.Absolute, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : true, expectedHasAllCountItems: false, expectedHasAllLengthItems : true,
      },
      { 
        testNumber: 4, bases: [CalculationBaseType.Count, CalculationBaseType.Count, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : false, expectedHasAllCountItems: true, expectedHasAllLengthItems : false,
      },
      { 
        testNumber: 5, bases: [CalculationBaseType.Count, CalculationBaseType.Absolute, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: true, expectedHasSingleLengthItem : false, expectedHasAllCountItems: true, expectedHasAllLengthItems : false,
      },
      { 
        testNumber: 6, bases: [CalculationBaseType.Absolute, CalculationBaseType.Absolute, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : false, expectedHasAllCountItems: false, expectedHasAllLengthItems : false,
      },
      { 
        testNumber: 7, bases: [CalculationBaseType.Count, CalculationBaseType.Count, CalculationBaseType.Count], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : false, expectedHasAllCountItems: true, expectedHasAllLengthItems : false,
      },
      { 
        testNumber: 8, bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Length], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : false, expectedHasAllCountItems: false, expectedHasAllLengthItems : true,
      },
    ].forEach((testCase) => {
      it(`should initialize member properties properly and refresh the grid. Test case number: ${testCase.testNumber}`, () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));

        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        let refreshWasCalled = false;
        const dxGridMock = {
          instance: {
            refresh: () => {
              refreshWasCalled = true
            },
          },
        };

        component.mepGrid.dxGrid = dxGridMock as any;
        component.items = [];
        
        let inx = 0;
        const assemblyItems: AssemblyItem[] = testCase.bases.map((base) => ({ itemId: (inx++).toString(), calculationBase: base } as AssemblyItem));

        component.initFromAssemblyItems(assemblyItems);

        expect(component.hasSingleCountItem).toBe(testCase.expectedHasSingleCountItem);
        expect(component.hasSingleLengthItem).toBe(testCase.expectedHasSingleLengthItem);
        expect(component.hasAllCountItems).toBe(testCase.expectedHasAllCountItems);
        expect(component.hasAllLengthItems).toBe(testCase.expectedHasAllLengthItems);
        expect(refreshWasCalled).toBe(true);
      });
    });

    [
      { 
        testNumber: 1, bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: true, expectedHasSingleLengthItem : true, expectedHasAllCountItems: false, expectedHasAllLengthItems : false,
      },
      { 
        testNumber: 2, bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Absolute], 
        expectedHasSingleCountItem: false, expectedHasSingleLengthItem : false, expectedHasAllCountItems: false, expectedHasAllLengthItems : true,
      },
    ].forEach((testCase) => {
      it(`should initialize member properties properly and not refresh the grid. Test case number: ${testCase.testNumber}`, () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));

        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        let refreshWasCalled = false;
        const dxGridMock = {
          instance: {
            refresh: () => {
              refreshWasCalled = true
            },
          },
        };

        component.mepGrid.dxGrid = dxGridMock as any;
        
        let inx = 0;
        const assemblyItems: AssemblyItem[] = testCase.bases.map((base) => ({ itemId: (inx++).toString(), calculationBase: base } as AssemblyItem));

        component.items = assemblyItems;
        component.hasSingleCountItem = testCase.expectedHasSingleCountItem;
        component.hasSingleLengthItem = testCase.expectedHasSingleLengthItem;
        component.hasAllCountItems = testCase.expectedHasAllCountItems;
        component.hasAllLengthItems = testCase.expectedHasAllLengthItems;

        component.initFromAssemblyItems(assemblyItems);

        expect(refreshWasCalled).toBe(false);
      });
    });
  });

  describe('hasSingleMeasureTypeItem and hasAllMeasureTypeItems and gridNeedsRefresh', () => {
    it('should test hasSingleMeasureTypeItem', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemSingleCount: AssemblyItem[] = [
        { itemId: '123', measureType: ItemMeasureType.Length } as AssemblyItem,
        { itemId: '234', measureType: ItemMeasureType.Count } as AssemblyItem,
        { itemId: '456', measureType: ItemMeasureType.Length } as AssemblyItem,
      ];

      const itemMultipleCount: AssemblyItem[] = [
        { itemId: '123', measureType: ItemMeasureType.Length } as AssemblyItem,
        { itemId: '234', measureType: ItemMeasureType.Count } as AssemblyItem,
        { itemId: '456', measureType: ItemMeasureType.Count } as AssemblyItem,
      ];

      expect(component.hasSingleMeasureTypeItem(itemSingleCount, ItemMeasureType.Count)).toBe(true);
      expect(component.hasSingleMeasureTypeItem(itemSingleCount, ItemMeasureType.Length)).toBe(false);
      expect(component.hasSingleMeasureTypeItem(itemMultipleCount, ItemMeasureType.Count)).toBe(false);
      expect(component.hasSingleMeasureTypeItem(itemMultipleCount, ItemMeasureType.Length)).toBe(true);
    });

    it('should test hasAllMeasureTypeItems', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemSingleCount: AssemblyItem[] = [
        { itemId: '123', measureType: ItemMeasureType.Length } as AssemblyItem,
        { itemId: '234', measureType: ItemMeasureType.Count } as AssemblyItem,
        { itemId: '456', measureType: ItemMeasureType.Length } as AssemblyItem,
      ];

      const itemAllCount: AssemblyItem[] = [
        { itemId: '123', measureType: ItemMeasureType.Count } as AssemblyItem,
        { itemId: '234', measureType: ItemMeasureType.Count } as AssemblyItem,
        { itemId: '456', measureType: ItemMeasureType.Count } as AssemblyItem,
      ];
      expect(component.hasAllMeasureTypeItems(itemSingleCount, ItemMeasureType.Count)).toBe(false);
      expect(component.hasAllMeasureTypeItems(itemAllCount, ItemMeasureType.Count)).toBe(true);
    });

    it('should test gridNeedsRefresh', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.items = [];
      component.hasSingleCountItem = false;
      component.hasSingleLengthItem = false;
      component.hasAllCountItems = false;
      component.hasAllLengthItems = false;

      expect(component.gridNeedsRefresh([], true, false, false, false)).toBe(true);
      expect(component.gridNeedsRefresh([], false, true, false, false)).toBe(true);
      expect(component.gridNeedsRefresh([], false, false, true, false)).toBe(true);
      expect(component.gridNeedsRefresh([], false, false, false, true)).toBe(true);
      expect(component.gridNeedsRefresh([], false, false, false, false)).toBe(false);
    });
  });

  describe('disableCellEditor', () => {
    it('should test disableCellEditor on hasAllCountItems', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // should return true when feature on and editing non-editable
      component.takeoffHasCountMeasureType = true;
      component.takeoffHasLengthMeasureType = false;
      component.hasAllCountItems = true;

      component.isInEditMode = true;
      component.isInLinkingMode = false;
      component.isLinked = false;
      expect(component.gridOptions.disableCellEditor('measureType', 0, {})).toBe(false);

      component.isInEditMode = false;
      component.isInLinkingMode = false;
      component.isLinked = true;
      expect(component.gridOptions.disableCellEditor('measureType', 0, {})).toBe(false);

      component.isInEditMode = true;
      component.isInLinkingMode = false;
      component.isLinked = true;
      expect(component.gridOptions.disableCellEditor('measureType', 0, {})).toBe(true);
    });

    it('should test disableCellEditor on hasAllCountItems when in linking mode', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // should return true when feature on and editing non-editable
      component.takeoffHasCountMeasureType = true;
      component.takeoffHasLengthMeasureType = false;
      component.hasAllCountItems = true;

      component.isInEditMode = false;
      component.isLinked = false;
      component.isInLinkingMode = true;

      expect(component.gridOptions.disableCellEditor('measureType', 0, {})).toBe(true);
    });

    [
      { 
        testCaseNumber: 1,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: false,
        isLinked: false,
        isInLinkingMode: true,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 2,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: false,
        isLinked: false,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 3,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 4,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: false,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 5,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: false,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 6,
        takeoffHasCountMeasureType: false, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 7,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Length,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 8,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 9,
        takeoffHasCountMeasureType: false, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: false, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 10,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: true,
      },
      { 
        testCaseNumber: 11,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Length,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: true,
      },
      { 
        testCaseNumber: 12,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: true,
      },
      { 
        testCaseNumber: 13,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: null,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: true,
      },
      { 
        testCaseNumber: 14,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Length, 
        calculationBase: null,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 15,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: null,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: true,
      },
      { 
        testCaseNumber: 16,
        takeoffHasCountMeasureType: true, 
        takeoffHasLengthMeasureType: false, 
        hasSingleCountItem: false, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Count,
        isInEditMode: true,
        isLinked: true,
        isInLinkingMode: false,
        expectedIsRowDisabled: false,
      },
      { 
        testCaseNumber: 17,
        takeoffHasCountMeasureType: false, 
        takeoffHasLengthMeasureType: true, 
        hasSingleCountItem: true, 
        hasSingleLengthItem: true, 
        measureType: ItemMeasureType.Count, 
        calculationBase: CalculationBaseType.Length,
        isInEditMode: false,
        isLinked: false,
        isInLinkingMode: true,
        expectedIsRowDisabled: true,
      },
    ].forEach((testCase) => {
      it(`should enable/disable the cell. Test case number: ${testCase.testCaseNumber}`, () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));

        const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        // should return true when feature on and editing non-editable
        component.takeoffHasCountMeasureType = testCase.takeoffHasCountMeasureType;
        component.takeoffHasLengthMeasureType = testCase.takeoffHasLengthMeasureType;
        component.hasSingleLengthItem = testCase.hasSingleLengthItem;
        component.hasSingleCountItem = testCase.hasSingleCountItem;

        component.isInEditMode = testCase.isInEditMode;
        component.isLinked = testCase.isLinked;
        component.isInLinkingMode = testCase.isInLinkingMode;

        const row = { measureType: testCase.measureType, calculationBase: testCase.calculationBase};
        expect(component.gridOptions.disableCellEditor('calculationBase', 0, row)).toBe(testCase.expectedIsRowDisabled);
      });
    });


    it('should test disableCellEditor on hasAllLengthItems', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = true;

      component.takeoffHasCountMeasureType = false;
      component.takeoffHasLengthMeasureType = true;
      component.hasAllLengthItems = true;

      expect(component.gridOptions.disableCellEditor('measureType', 0, {})).toBe(true);
    });

    it('should test disableCellEditor on hasSingleCountItem', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = true;

      component.takeoffHasCountMeasureType = true;
      component.hasSingleCountItem = true;

      expect(component.gridOptions.disableCellEditor('measureType', 0, { measureType: ItemMeasureType.Count })).toBe(
        true
      );
    });

    it('should test disableCellEditor on hasSingleLengthItem', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = true;

      component.takeoffHasLengthMeasureType = true;
      component.hasSingleLengthItem = true;

      expect(component.gridOptions.disableCellEditor('measureType', 0, { measureType: ItemMeasureType.Length })).toBe(
        true
      );
    });
  });

  describe('getItemDeleteTooltip', () => {
    const items: AssemblyItem[] = [
      { itemId: '123', measureType: ItemMeasureType.Length } as AssemblyItem,
      { itemId: '234', measureType: ItemMeasureType.Count } as AssemblyItem,
      { itemId: '456', measureType: ItemMeasureType.Length } as AssemblyItem,
    ];

    it('should test getItemDeleteTooltip for no selected row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.getItemDeleteTooltipKey(undefined, items);
      expect(result).toBe('assembliesTakeoffFeature.assemblyItems.selectRowToDelete');
    });

    it('should test getItemDeleteTooltip for normal selected row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.getItemDeleteTooltipKey(items[0], items);
      expect(result).toBe('assembliesTakeoffFeature.assemblyItems.deleteButtonTooltip');
    });

    it('should test getItemDeleteTooltip for only one row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.getItemDeleteTooltipKey(items[0], [items[0]]);
      expect(result).toBe('assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty');
    });

    it('should test getItemDeleteTooltip for single diff based selected row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = true;
      component.isInLinkingMode = true;

      const result = component.getItemDeleteTooltipKey(items[1], items);
      expect(result).toBe('assembliesTakeoffFeature.assemblyItems.assemblyMustContainCountAndLengthItems');
    });
  });

  describe('getItemDeleteIsDisabled', () => {
    const items: AssemblyItem[] = [
      { itemId: '123', measureType: ItemMeasureType.Length } as AssemblyItem,
      { itemId: '234', measureType: ItemMeasureType.Count } as AssemblyItem,
      { itemId: '456', measureType: ItemMeasureType.Length } as AssemblyItem,
    ];

    it('should test getItemDeleteIsDisabled for no selected row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.getItemDeleteIsDisabled(undefined, items);
      expect(result).toBe(true);
    });

    it('should test getItemDeleteIsDisabled for normal selected row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.getItemDeleteIsDisabled(items[0], items);
      expect(result).toBe(false);
    });

    it('should test getItemDeleteIsDisabled for single diff based selected row', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = true;
      component.isInLinkingMode = true;

      const result = component.getItemDeleteIsDisabled(items[1], items);
      expect(result).toBe(true);
    });

    it('should test getItemDeleteIsDisabled for single diff based selected row but isInEditMode is false ', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = false;
      component.isLinked = true;
      component.isInLinkingMode = true;

      const result = component.getItemDeleteIsDisabled(items[1], items);
      expect(result).toBe(true);
    });

    it('should test getItemDeleteIsDisabled for single diff based selected row but isTakeoffMeasureReadOnly is false ', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = false;
      component.isInLinkingMode = true;

      const result = component.getItemDeleteIsDisabled(items[1], items);
      expect(result).toBe(true);
    });

    it('should test getItemDeleteIsDisabled for single diff based selected row but isInLinkingMode is false ', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = false;
      component.isInLinkingMode = false;

      const result = component.getItemDeleteIsDisabled(items[1], items);
      expect(result).toBe(false);
    });

    it('should test getItemDeleteIsDisabled for single diff based selected row but isInLinkingMode is false ', () => {
      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isInEditMode = true;
      component.isLinked = false;
      component.isInLinkingMode = false;

      const result = component.getItemDeleteIsDisabled(items[1], items);
      expect(result).toBe(false);
    });

    describe('cannotDeleteLastAssemblyItemOfType', () => {
      beforeEach(() => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'featureAssemblyItemsEnhancements$').and.returnValue(of(true));
      });

      [
        {bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute], indexToDelete: 0, expectedIsDeleteDisabled: true, testNumber: 1},
        {bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute], indexToDelete: 1, expectedIsDeleteDisabled: true, testNumber: 2},
        {bases: [CalculationBaseType.Length, CalculationBaseType.Count, CalculationBaseType.Absolute], indexToDelete: 2, expectedIsDeleteDisabled: false, testNumber: 3},
        {bases: [CalculationBaseType.Length, CalculationBaseType.Absolute, CalculationBaseType.Absolute], indexToDelete: 1, expectedIsDeleteDisabled: false, testNumber: 4},
        {bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Absolute], indexToDelete: 0, expectedIsDeleteDisabled: false, testNumber: 5},
        {bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Absolute], indexToDelete: 1, expectedIsDeleteDisabled: false, testNumber: 6},
        {bases: [CalculationBaseType.Length, CalculationBaseType.Length, CalculationBaseType.Length], indexToDelete: 2, expectedIsDeleteDisabled: false, testNumber: 6},
      ].forEach((testCase) => {
        it(`should test getItemDeleteIsDisabled when editing is enabled. Test case number ${testCase.testNumber}`, () => {
          const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          component.isInEditMode = true;
          component.isLinked = true;
          component.isInLinkingMode = false;

          let inx = 0;
          const assemblyItems: AssemblyItem[] = testCase.bases.map((base) => ({ itemId: (inx++).toString(), calculationBase: base } as AssemblyItem));

          const result = component.getItemDeleteIsDisabled(assemblyItems[testCase.indexToDelete], assemblyItems);
          expect(result).toBe(testCase.expectedIsDeleteDisabled);
        });
      });
    });
  });
});
