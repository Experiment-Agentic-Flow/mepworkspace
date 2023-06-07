import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssemblyItemsGridComponent } from './assembly-items-grid.component';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import DataSource from 'devextreme/data/data_source';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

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
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacadeStub },
        {
          provide: AssemblyItemsGridDefinition,
          useFactory: () => assemblyItemsGridDefinitionStub,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set grid columns', () => {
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

  it('should disable add assembly button in the toolbar when annotation has been started', () => {
    const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.measureReadOnly$ = of(true);

    component.ngOnInit();

    let expected: boolean;
    component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disabled) => (expected = disabled));

    expect(expected).toEqual(true);
  });

  it('should disable delete item button in the toolbar when annotation has been started', () => {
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

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { quantity: 5 }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemsCountChanged).toHaveBeenCalledWith('1', 5);
    });

    it('should call itemsFrequencyChange if an items assemblyItemFrequency is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'itemsFrequencyChanged');

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { assemblyItemFrequency: 10 }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.itemsFrequencyChanged).toHaveBeenCalledWith('1', 10);
    });

    it('should call measureTypeChanged if an items measureType is changed', () => {
      const assemblyItemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(assemblyItemsFacade, 'measureTypeChanged');

      const fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const event = { changes: [{ data: { measureType: ItemMeasureType.Count }, key: { itemId: '1' } }] };
      component.onSaving(event);

      expect(assemblyItemsFacade.measureTypeChanged).toHaveBeenCalledWith('1', ItemMeasureType.Count);
    });
  });
});
