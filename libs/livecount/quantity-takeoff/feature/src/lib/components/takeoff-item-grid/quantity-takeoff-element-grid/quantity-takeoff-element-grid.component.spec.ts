import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection, signal, afterNextRender } from '@angular/core';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of, Subject } from 'rxjs';
import { TakeoffItemGridColumnDefinition } from './../configuration/takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig } from './../configuration/takeoff-item-grid-config';
import { TakeoffElementGridComponent } from './quantity-takeoff-element-grid.component';
import { StateService } from '../../../application-services/state.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { clearSelectedAnnotation } from '../../../constants/constants';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffOPFSService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, ArchitecturalItemTypes } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffGridsCoordinatorService } from '../../../services/quantity-takeoff-grids-coordinator.service';
import { AddTakeoffWorkflow } from '../../../models/add-takeoff-workflow.enum';
import { QuantityTakeoffGridsNewRowManagementService } from '../../../services/quantity-takeoff-grids-new-row-management.service';

// Mock afterNextRender to run callbacks synchronously in tests
jest.mock('@angular/core', () => {
  const actualModule = jest.requireActual('@angular/core');
  return {
    ...actualModule,
    afterNextRender: (callback: () => void) => callback(),
  };
});

describe('TakeoffElementGridComponent', () => {
  let component: TakeoffElementGridComponent;
  let fixture: ComponentFixture<TakeoffElementGridComponent>;
  let actions$: Observable<any>;
  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade);
  const selectedRowsSignal = signal<any[]>([]);

  beforeEach(() => {
    (takeoffManagerFacade as any).clearRowsSelection$ = EMPTY;
    (takeoffManagerFacade as any).selectedRows = selectedRowsSignal;
    takeoffManagerFacade.rowsSelected = jest.fn();
    selectedRowsSignal.set([]);
  });

  const columnDefinitionsStub = MockService(TakeoffItemGridColumnDefinition, {
    itemDescription: {},
    itemType: {},
    origin: {},
    documentName: {},
  });

  const stateServiceStub = MockService(StateService, {
    getAllDocumentNames: () => [],
    userId$: EMPTY,
  });

  const quantityTakeoffOPFSServiceMock = MockService(QuantityTakeoffOPFSService, {
    initializeOPFS: jest.fn().mockResolvedValue(true),
    initializeWorker: jest.fn().mockResolvedValue(true),
    loadEstimateItems: jest.fn().mockResolvedValue([]),
    loadEstimateElementsByParentId: jest.fn().mockResolvedValue([]),
  } as Partial<QuantityTakeoffOPFSService>);

  const takeoffItemGridConfigMock = MockService(TakeoffItemGridConfig, {
    getDataSourceConfiguration: jest.fn().mockReturnValue(
      new DataSource({
        key: 'id',
        load: () => Promise.resolve({ data: [], totalCount: 0 }),
        onChanged: () => {}, // Mock the onChanged handler
      })
    ),
  });

  const estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: 'US customary units (feet, inches)',
  } as Estimate);

  beforeEach(async () => {
    const quantityTakeoffGridsCoordinatorService = MockService(QuantityTakeoffGridsCoordinatorService, {
      activeAddTakeoffWorkflow$: EMPTY,
      addElementToGrid$: EMPTY,
      itemGridExpanded$: EMPTY,
      itemsSelected$: EMPTY,
    });

    const quantityTakeoffGridsNewRowManagementService = MockService(QuantityTakeoffGridsNewRowManagementService);

    await TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [TakeoffElementGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: QuantityTakeoffOPFSService, useFactory: () => quantityTakeoffOPFSServiceMock },
        { provide: TakeoffItemGridConfig, useFactory: () => takeoffItemGridConfigMock },
        { provide: QuantityTakeoffGridsCoordinatorService, useFactory: () => quantityTakeoffGridsCoordinatorService },
        {
          provide: QuantityTakeoffGridsNewRowManagementService,
          useFactory: () => quantityTakeoffGridsNewRowManagementService,
        },
        provideMockStore(),
        provideMockActions(() => actions$),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
      dataField: 'itemDescription',
      name: 'itemDescription',
      caption: 'Item Description',
      allowEditing: true,
      allowSorting: true,
      cssClass: 'item-description-class',
      width: '30%',
    });

    takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
      dataField: 'itemType',
      name: 'itemType',
      caption: 'Item Type',
      allowSorting: true,
      cssClass: 'item-type-class',
      width: '30%',
    });

    takeoffItemGridColumnDefinition['origin'] = createColumnOptions({
      dataField: 'origin',
      name: 'origin',
      caption: 'Origin',
      allowSorting: true,
      width: '30%',
    });

    takeoffItemGridColumnDefinition['documentName'] = createColumnOptions({
      dataField: 'jobModelId',
      name: 'documentName',
      dataType: 'string',
      filterOperations: ['contains'],
      allowFiltering: true,
    });

    takeoffItemGridColumnDefinition['count'] = createColumnOptions({
      dataField: 'count',
      name: 'count',
      caption: 'Count',
      allowSorting: true,
      allowFiltering: true,
      allowSearch: true,
    });

    fixture = TestBed.createComponent(TakeoffElementGridComponent);
    component = fixture.componentInstance;
    component.columns = [
      {
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowFiltering: true,
        allowEditing: true,
        allowSorting: true,
        cssClass: 'item-description-class',
        width: '30%',
      },
      {
        dataField: 'itemType',
        caption: 'Item Type',
        allowFiltering: true,
        allowSorting: true,
        cssClass: 'item-type-class',
        width: '30%',
      },
      {
        dataField: 'origin',
        caption: 'Origin',
        allowFiltering: true,
        allowSorting: true,
        width: '30%',
      },
      {
        dataField: 'jobModelId',
        name: 'documentName',
        dataType: 'string',
        filterOperations: ['contains'],
        allowFiltering: true,
      },
      {
        dataField: 'count',
        name: 'count',
        caption: 'Count',
        allowSorting: true,
        allowFiltering: true,
        allowSearch: true,
      },
    ];
    fixture.detectChanges();

    component.elementGrid.dxGrid = <any>{
      instance: {
        columnOption: jest.fn(),
        refresh: jest.fn(),
        state: jest.fn(),
        deselectAll: jest.fn(),
        deselectRows: jest.fn(),
        selectAll: jest.fn(),
        selectRows: jest.fn(),
        getScrollable: jest.fn(() => ({
          scrollTo: jest.fn(),
          scrollTop: jest.fn().mockReturnValue(0),
        })),
        saveEditData: jest.fn(),
        updateDimensions: jest.fn(),
        beginUpdate: jest.fn(),
        endUpdate: jest.fn(),
        on: jest.fn(),
        option: jest.fn(),
        addRow: jest.fn(),
        cellValue: jest.fn(),
        repaint: jest.fn(),
        getDataSource: jest.fn(() => ({
          load: jest.fn().mockResolvedValue(undefined),
          items: jest.fn().mockReturnValue([]),
          totalCount: () => 0,
        })),
      },
      dataSource: new DataSource({
        key: 'id',
        load: () => Promise.resolve({ data: [], totalCount: 0 }),
        onChanged: () => {}, // Mock the onChanged handler to match the implementation
      }),
    };
  }

  it('should create', () => {
    createComponent();

    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data', () => {
      createComponent();
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          hoverStateEnabled: true,
          disabled: false,
          columnResizingMode: 'widget',
          columnAutoWidth: true,
          wordWrapEnabled: true,
          allowColumnResizing: true,
          columnMinWidth: 16,
          editing: expect.objectContaining({
            mode: 'cell',
            trimValues: true,
          }),
          stateStoring: expect.objectContaining({
            type: 'custom',
            enabled: true,
          }),
          paging: expect.objectContaining({
            enabled: true,
            pageSize: 50,
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: true,
          allowSorting: true,
          cssClass: 'item-description-class',
          width: '30%',
          caption: 'Item Description',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowSorting: true,
          cssClass: 'item-type-class',
          width: '30%',
          caption: 'Item Type',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        expect.objectContaining({
          allowSorting: true,
          width: '30%',
          caption: 'Origin',
        })
      );
      expect(component.gridOptions.columns[3]).toEqual(
        expect.objectContaining({
          dataField: 'jobModelId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: false,
        })
      );
    });
  });

  describe('onGridRowSelectionChange', () => {
    let rowsSelectedSpy: jest.SpyInstance;
    let event: any;

    beforeEach(() => {
      rowsSelectedSpy = jest.spyOn(TestBed.inject(QuantityTakeoffManagerFacade), 'rowsSelected');
      event = {
        selectedRowsData: [],
        selectedRowKeys: [],
      };
    });

    it('should call rowsSelected with selected rows and parentId', () => {
      createComponent();
      component['isGridInitialized'].set(true);
      component.parentId = 'parent-1';
      const rows = [{ id: 'row-1', parentId: 'parent-1' }];
      event.selectedRowsData = rows;
      event.selectedRowKeys = ['row-1'];
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
        totalCount: () => 1,
      } as any);

      component.gridOptions.onSelectionChanged(event as any);

      expect(rowsSelectedSpy).toHaveBeenCalledWith(rows, 'parent-1');
    });

    it('should not call facade.rowsSelected when grid is not initialized', () => {
      createComponent();
      // isGridInitialized defaults to false — set to true only in onContentReady
      event.selectedRowsData = [{ id: 'row-1' }];

      component.gridOptions.onSelectionChanged(event as any);

      expect(rowsSelectedSpy).not.toHaveBeenCalled();
    });

    it('should not call facade.rowsSelected when doNotTriggerSelectionChange is true', () => {
      createComponent();
      component['isGridInitialized'].set(true);
      component['doNotTriggerSelectionChange'].set(true);
      event.selectedRowsData = [{ id: 'row-1' }];

      component.gridOptions.onSelectionChanged(event as any);

      expect(rowsSelectedSpy).not.toHaveBeenCalled();
    });

    describe('checkbox selection mode', () => {
      beforeEach(() => {});

      it('should emit parentSelected when not all elements are selected and parent was previously selected', () => {
        createComponent();
        component['isGridInitialized'].set(true);
        component.parentId = 'parent-1';
        component['parentIsSelected'].set(true); // Parent was previously selected
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 3,
        } as any);
        const parentSelectedSpy = jest.spyOn(component.parentSelected, 'emit');

        // selectedRowKeys.length (1) !== totalCount (3) → allChildrenSelected = false
        // parentIsSelected = true → false !== true → emit
        component.gridOptions.onSelectionChanged({
          selectedRowsData: [{ id: 'elem-1', parentId: 'parent-1' }],
          selectedRowKeys: ['elem-1'],
        } as any);

        expect(parentSelectedSpy).toHaveBeenCalledWith({ itemId: 'parent-1', isSelected: false });
        expect(component['parentIsSelected']()).toBe(false);
      });

      it('should emit parentSelected as true when all elements are selected and parent was not selected', () => {
        createComponent();
        component['isGridInitialized'].set(true);
        component.parentId = 'parent-1';
        component['parentIsSelected'].set(false); // Parent was not selected
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 2,
        } as any);
        const parentSelectedSpy = jest.spyOn(component.parentSelected, 'emit');

        // selectedRowKeys.length (2) === totalCount (2) → allChildrenSelected = true
        // parentIsSelected = false → true !== false → emit
        component.gridOptions.onSelectionChanged({
          selectedRowsData: [
            { id: 'elem-1', parentId: 'parent-1' },
            { id: 'elem-2', parentId: 'parent-1' },
          ],
          selectedRowKeys: ['elem-1', 'elem-2'],
        } as any);

        expect(parentSelectedSpy).toHaveBeenCalledWith({ itemId: 'parent-1', isSelected: true });
        expect(component['parentIsSelected']()).toBe(true);
      });

      it('should NOT emit parentSelected when allChildrenSelected equals parentIsSelected', () => {
        createComponent();
        component['isGridInitialized'].set(true);
        component.parentId = 'parent-1';
        component['parentIsSelected'].set(false); // Parent was not selected
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 3,
        } as any);
        const parentSelectedSpy = jest.spyOn(component.parentSelected, 'emit');

        // selectedRowKeys.length (1) !== totalCount (3) → allChildrenSelected = false
        // parentIsSelected = false → false !== false → do NOT emit
        component.gridOptions.onSelectionChanged({
          selectedRowsData: [{ id: 'elem-1', parentId: 'parent-1' }],
          selectedRowKeys: ['elem-1'],
        } as any);

        expect(parentSelectedSpy).not.toHaveBeenCalled();
      });

      it('should call rowsSelected with the element parentId', () => {
        createComponent();
        component['isGridInitialized'].set(true);
        component.parentId = 'parent-1';
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 1,
        } as any);
        const rowsSelectedSpy = jest.spyOn(TestBed.inject(QuantityTakeoffManagerFacade), 'rowsSelected');
        const rows = [{ id: 'elem-1', parentId: 'parent-1' }];

        component.gridOptions.onSelectionChanged({
          selectedRowsData: rows,
          selectedRowKeys: ['elem-1'],
        } as any);

        expect(rowsSelectedSpy).toHaveBeenCalledWith(rows, 'parent-1');
      });

      it('should update parentIsSelected to false when a child is deselected (partial selection)', () => {
        // Regression test: when a child is deselected and parent checkbox becomes unchecked,
        // parentIsSelected must be updated to false so re-expanding doesn't incorrectly selectAll.
        createComponent();
        component['isGridInitialized'].set(true);
        component.parentId = 'parent-1';
        component['parentIsSelected'].set(true); // Parent was previously selected
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 3,
        } as any);

        // Deselect one child: selectedRowKeys.length (2) !== totalCount (3) → parentSelection = false
        component.gridOptions.onSelectionChanged({
          selectedRowsData: [
            { id: 'elem-1', parentId: 'parent-1' },
            { id: 'elem-2', parentId: 'parent-1' },
          ],
          selectedRowKeys: ['elem-1', 'elem-2'],
        } as any);

        expect(component['parentIsSelected']()).toBe(false);
      });

      it('should update parentIsSelected to true when all children are selected', () => {
        createComponent();
        component['isGridInitialized'].set(true);
        component.parentId = 'parent-1';
        component['parentIsSelected'].set(false); // Parent was not selected
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 2,
        } as any);

        // Select all children: selectedRowKeys.length (2) === totalCount (2) → allChildrenSelected = true
        component.gridOptions.onSelectionChanged({
          selectedRowsData: [
            { id: 'elem-1', parentId: 'parent-1' },
            { id: 'elem-2', parentId: 'parent-1' },
          ],
          selectedRowKeys: ['elem-1', 'elem-2'],
        } as any);

        expect(component['parentIsSelected']()).toBe(true);
      });
    });
  });

  describe('onCellClick', () => {
    it('should emit the selected takeoff id when the cell is clicked', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

      component.onCellClick({
        column: { name: 'count' },
        data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
      } as any);
      expect(emitterSpy).toHaveBeenCalledWith('1');
    });

    it('should emit clearSelectedAnnotation when the selected takeoff id is undefined on cell click', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

      component.onCellClick({
        column: { name: 'count' },
        data: { count: { annotationId: '1234' } },
      } as any);
      expect(emitterSpy).toHaveBeenCalledWith(clearSelectedAnnotation);
    });

    it('should not emit when event is falsy', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

      component.onCellClick(null as any);

      expect(emitterSpy).not.toHaveBeenCalled();
    });
  });

  describe('createSelectionOptions', () => {
    it('should always configure checkbox selection options', () => {
      createComponent();

      expect(component.gridOptions.selection).toEqual(
        expect.objectContaining({
          mode: 'multiple',
          selectAllMode: 'allPages',
          allowSelectAll: true,
          showCheckBoxesMode: 'onClick',
        })
      );
    });
  });

  describe('onRowUpdating', () => {
    it('should emit the Updating element grid id', () => {
      createComponent();
      fixture.detectChanges();
      const emitterSpy = jest.spyOn(component.elementGridUpdating, 'emit');

      component.gridOptions.onRowUpdating({ key: '1' } as any);
      expect(emitterSpy).toHaveBeenCalledWith('1');
    });
  });

  describe('onRowUpdated', () => {
    it('should emit the updated element id', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = jest.spyOn(component.elementUpdated, 'emit');

      component.gridOptions.onRowUpdated({ key: '1' } as any);
      expect(emitterSpy).toHaveBeenCalledWith('1');
    });
  });

  describe('onEditingStart', () => {
    it('should prevent cell editing when cell has annotation', () => {
      createComponent();
      fixture.detectChanges();

      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'preventGridsEditingCellIfAnnotated');

      component.gridOptions.onEditingStart({} as any);

      expect(quantityTakeoffGridsCoordinatorService.preventGridsEditingCellIfAnnotated).toHaveBeenCalledWith({} as any);
    });
  });

  describe('onEditorPreparing', () => {
    it('should set up new row validation while editor preparing', () => {
      createComponent();
      fixture.detectChanges();

      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'validateNewRow');

      component.gridOptions.onEditorPreparing({} as any);

      expect(quantityTakeoffGridsNewRowManagementService.validateNewRow).toHaveBeenCalledWith({} as any);
    });
  });

  describe('onCellPrepared', () => {
    it('should make cell read-only when it has annotation', () => {
      createComponent();
      fixture.detectChanges();

      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'makeCellsReadOnlyIfAnnotated');

      component.gridOptions.onCellPrepared({} as any);

      expect(quantityTakeoffGridsCoordinatorService.makeCellsReadOnlyIfAnnotated).toHaveBeenCalledWith({} as any);
    });
  });

  describe('onToolbarPreparing', () => {
    it('should not show toolbar items when toolbarPreparing is called', () => {
      createComponent();
      fixture.detectChanges();
      const mockEvent = { toolbarOptions: { visible: true } } as any;

      component.gridOptions.onToolbarPreparing(mockEvent);
      expect(mockEvent.toolbarOptions.visible).toBe(false);
    });
  });

  describe('clearRowsSelection$', () => {
    let clearRowsSelectionSubject: Subject<void>;

    beforeEach(() => {
      clearRowsSelectionSubject = new Subject<void>();
      (takeoffManagerFacade as any).clearRowsSelection$ = clearRowsSelectionSubject.asObservable();
    });

    it('should call deselectAll when clearRowsSelection$ emits and grid is initialized', () => {
      createComponent();
      component['isGridInitialized'].set(true);

      clearRowsSelectionSubject.next();

      expect(component.elementGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
    });

    it('should NOT call deselectAll when clearRowsSelection$ emits and grid is not initialized', () => {
      createComponent();
      // isGridInitialized defaults to false

      clearRowsSelectionSubject.next();

      expect(component.elementGrid.dxGrid.instance.deselectAll).not.toHaveBeenCalled();
    });
  });

  describe('itemsSelected$', () => {
    let itemsSelectedSubject: Subject<{ itemId: string; isSelected: boolean }[]>;

    beforeEach(() => {
      itemsSelectedSubject = new Subject<{ itemId: string; isSelected: boolean }[]>();
      const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      (coordinatorService as any).itemsSelected$ = itemsSelectedSubject.asObservable();
    });

    it('should call selectAll when this parent appears in the list with isSelected true', () => {
      createComponent();
      component.parentId = 'parent-1';

      itemsSelectedSubject.next([{ itemId: 'parent-1', isSelected: true }]);

      expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalledTimes(1);
      expect(component['parentIsSelected']()).toBe(true);
    });

    it('should call deselectAll when this parent appears in the list with isSelected false', () => {
      createComponent();
      component.parentId = 'parent-1';

      itemsSelectedSubject.next([{ itemId: 'parent-1', isSelected: false }]);

      expect(component.elementGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
      expect(component['parentIsSelected']()).toBe(false);
    });

    it('should call selectAll when this parent is one of many items in the list', () => {
      createComponent();
      component.parentId = 'parent-1';

      itemsSelectedSubject.next([
        { itemId: 'other-parent', isSelected: true },
        { itemId: 'parent-1', isSelected: true },
      ]);

      expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalledTimes(1);
    });

    it('should NOT react when the emitted list does not contain this parentId', () => {
      createComponent();
      component.parentId = 'parent-1';
      // Set initial state
      component['parentIsSelected'].set(true);

      itemsSelectedSubject.next([{ itemId: 'other-parent', isSelected: true }]);

      expect(component.elementGrid.dxGrid.instance.selectAll).not.toHaveBeenCalled();
      expect(component.elementGrid.dxGrid.instance.deselectAll).not.toHaveBeenCalled();
      // parentIsSelected should NOT change when this parent is not in the list
      expect(component['parentIsSelected']()).toBe(true);
    });

    it('should NOT change parentIsSelected when parent is not in the emitted list', () => {
      // The onSelectionChanged handler is responsible for updating parentIsSelected
      // when a child is deselected within the element grid, not this subscription.
      // This subscription only reacts when this parent is EXPLICITLY mentioned.
      createComponent();
      component.parentId = 'parent-1';
      // Simulate parent was previously selected
      component['parentIsSelected'].set(true);

      // Parent is NOT in the list - this emission is about other parents
      itemsSelectedSubject.next([{ itemId: 'other-parent', isSelected: true }]);

      // parentIsSelected should remain unchanged
      expect(component['parentIsSelected']()).toBe(true);
      expect(component.elementGrid.dxGrid.instance.deselectAll).not.toHaveBeenCalled();
    });
  });

  describe('scrollLeft', () => {
    it('grid should scroll according to the master grid scroll', fakeAsync(() => {
      createComponent();
      fixture.detectChanges();
      component.scrollLeft = 10;
      const scrollSpy = jest.fn();
      jest
        .spyOn(component.elementGrid.dxGrid.instance, 'getScrollable')
        .mockReturnValueOnce({ scrollTo: scrollSpy } as any);

      component.elementGrid.gridOptions.onContentReady({} as any);
      tick();

      expect(scrollSpy).toHaveBeenCalledWith({ left: 10 });
    }));

    it('should scroll immediately when scrollLeft is set after grid is initialized', () => {
      createComponent();
      component['isGridInitialized'].set(true);
      const scrollSpy = jest.fn();
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getScrollable').mockReturnValue({
        scrollTo: scrollSpy,
        scrollTop: jest.fn().mockReturnValue(5),
      } as any);

      component.scrollLeft = 20;

      expect(scrollSpy).toHaveBeenCalledWith({ left: 20 });
    });

    it('should scroll when scrollLeft is set even before grid is initialized', () => {
      createComponent();
      // isGridInitialized defaults to false
      const scrollSpy = jest.fn();
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getScrollable').mockReturnValue({
        scrollTo: scrollSpy,
        scrollTop: jest.fn().mockReturnValue(0),
      } as any);

      component.scrollLeft = 20;

      expect(scrollSpy).toHaveBeenCalledWith({ left: 20 });
    });
  });

  describe('onContentReady', () => {
    it('should call selectRows with matching element keys on first content ready', fakeAsync(() => {
      selectedRowsSignal.set([
        { id: 'elem-1', parentId: 'parent-1' },
        { id: 'elem-2', parentId: 'other-parent' }, // filtered out — different parent
      ]);
      createComponent();
      component.parentId = 'parent-1';

      component.gridOptions.onContentReady({} as any); // initializes grid + schedules pending selection
      tick(16); // Flush requestAnimationFrame

      expect(component.elementGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['elem-1'], false);
    }));

    it('should NOT call selectRows when no selected rows belong to this parent', fakeAsync(() => {
      selectedRowsSignal.set([{ id: 'elem-1', parentId: 'other-parent' }]);
      createComponent();
      component.parentId = 'parent-1';

      component.gridOptions.onContentReady({} as any);
      tick(16);

      expect(component.elementGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
    }));

    it('should NOT call selectRows when selectedRows is empty', fakeAsync(() => {
      selectedRowsSignal.set([]);
      createComponent();
      component.parentId = 'parent-1';

      component.gridOptions.onContentReady({} as any);
      tick(16);

      expect(component.elementGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
    }));

    it('should not re-run selection on subsequent onContentReady calls unless pendingSelectionRestore is set', fakeAsync(() => {
      selectedRowsSignal.set([{ id: 'elem-1', parentId: 'parent-1' }]);
      createComponent();
      component.parentId = 'parent-1';

      component.gridOptions.onContentReady({} as any); // first call — initializes + applies selection
      tick(16);
      (component.elementGrid.dxGrid.instance.selectRows as jest.Mock).mockClear();
      component.gridOptions.onContentReady({} as any); // second call — no pending selection, no-op
      tick(16);

      expect(component.elementGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
    }));

    it('should scroll to left on subsequent onContentReady calls', () => {
      createComponent();
      component.parentId = 'parent-1';
      component['isGridInitialized'].set(true);
      const scrollSpy = jest.fn();
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getScrollable').mockReturnValue({
        scrollTo: scrollSpy,
        scrollTop: jest.fn().mockReturnValue(0),
      } as any);

      component.gridOptions.onContentReady({} as any);

      expect(scrollSpy).toHaveBeenCalled();
    });

    describe('checkbox selection with selected parent row', () => {
      beforeEach(() => {});

      it('should selectAll when parent row is selected', fakeAsync(() => {
        createComponent();
        component.parentId = 'parent-1';
        // Set the parentIsSelected signal (tracked via itemsSelected$ subscription)
        component['parentIsSelected'].set(true);

        component.gridOptions.onContentReady({} as any); // initializes + schedules pending selection
        tick(16); // Flush requestAnimationFrame

        expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
        // selectRows should NOT be called — selectAll covers everything
        expect(component.elementGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
      }));

      it('should selectAll when parent is in selectedRows but parentIsSelected signal was not set (first expand after parent selected while collapsed)', fakeAsync(() => {
        // This tests the scenario where:
        // 1. Parent was selected while collapsed (itemsSelected$ emitted)
        // 2. Element grid component was created on first expand (AFTER the emission)
        // 3. parentIsSelected signal is still false (missed the emission)
        // 4. But the parent row IS in the facade's selectedRows()
        selectedRowsSignal.set([{ id: 'parent-1' }]); // Parent row in selectedRows
        createComponent();
        component.parentId = 'parent-1';
        // parentIsSelected is false (default) — simulating missed itemsSelected$ emission

        component.gridOptions.onContentReady({} as any);
        tick(16);

        expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
        // parentIsSelected should have been synced to true
        expect(component['parentIsSelected']()).toBe(true);
      }));

      it('should selectAll when parent is selected even with zero totalCount (data not yet loaded)', fakeAsync(() => {
        createComponent();
        component.parentId = 'parent-1';
        component['parentIsSelected'].set(true);
        jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
          totalCount: () => 0,
          items: jest.fn().mockReturnValue([]),
        } as any);

        component.gridOptions.onContentReady({} as any);
        tick(16);

        expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
      }));

      it('should call selectRows (not selectAll) when parent is NOT selected but elements are', fakeAsync(() => {
        selectedRowsSignal.set([
          // parent-1 itself is NOT in selectedRows — only its element
          { id: 'elem-1', parentId: 'parent-1' },
        ]);
        createComponent();
        component.parentId = 'parent-1';

        component.gridOptions.onContentReady({} as any);
        tick(16);

        expect(component.elementGrid.dxGrid.instance.selectRows).toHaveBeenCalledTimes(1);
        expect(component.elementGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['elem-1'], false);
        expect(component.elementGrid.dxGrid.instance.selectAll).not.toHaveBeenCalled();
      }));
    });
  });

  describe('onChanges', () => {
    const mockGridState = {
      columns: [{ dataField: 'column1', visibleWidth: 'auto', width: 100, visibleIndex: 0, visible: true }],
    };

    it('should call setGridState when gridState changes', () => {
      createComponent();
      component['isGridInitialized'].set(true);
      const gridStateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');

      const changes = {
        gridState: {
          currentValue: mockGridState,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      component.ngOnChanges(changes);

      expect(gridStateSpy).toHaveBeenCalled();
    });

    it('should re-apply selection after gridState changes, since state() resets selection as a side effect', fakeAsync(() => {
      // Regression test: ngOnChanges must use the shared applyGridStateAndSelection() helper
      // (not a bare setGridState()), otherwise an unrelated gridState input change (e.g. from
      // the parent grid's stateStoring.customSave firing after an unrelated option change)
      // silently wipes out selection with nothing to restore it.
      createComponent();
      component.parentId = 'parent-1';
      component['parentIsSelected'].set(true);
      component['isGridInitialized'].set(true);

      const changes = {
        gridState: {
          currentValue: mockGridState,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      component.ngOnChanges(changes);
      tick(16); // Flush requestAnimationFrame

      expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    }));

    it('should apply grid state and scroll when gridState changes', () => {
      createComponent();
      component['isGridInitialized'].set(true);
      component.gridState = mockGridState;
      const stateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');

      const changes = {
        gridState: {
          currentValue: mockGridState,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      component.ngOnChanges(changes);

      expect(stateSpy).toHaveBeenCalledWith(mockGridState);
    });

    it('should not call setGridState if gridState has not changed', () => {
      createComponent();
      const gridStateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');

      const previousState = { ...mockGridState };
      const changes = {
        gridState: {
          currentValue: mockGridState,
          previousValue: previousState,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(changes);

      expect(gridStateSpy).not.toHaveBeenCalled();
    });

    it('should call setGridState if gridState has changed even if deeply nested values', () => {
      createComponent();
      component['isGridInitialized'].set(true);
      const gridStateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');

      const previousState = {
        columns: [
          { dataField: 'column1', visibleWidth: 'auto', width: 50, visibleIndex: 0, visible: true }, // width changed
        ],
      };

      const changes = {
        gridState: {
          currentValue: mockGridState,
          previousValue: previousState,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(changes);

      expect(gridStateSpy).toHaveBeenCalled();
    });
  });

  describe('onInitNewRow', () => {
    let mockEvent: any;
    let mockDataSource: any;

    beforeEach(() => {
      createComponent();
      fixture.detectChanges();

      mockDataSource = {
        totalCount: jest.fn().mockReturnValue(2),
      };

      mockEvent = {
        data: {},
        component: {
          getDataSource: jest.fn().mockReturnValue(mockDataSource),
        },
      };
    });

    it('should set itemDescription with sequence number', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'Test Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.itemDescription).toBe('Test Item (3)');
    });

    it('should set itemType from parent', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'Test Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.itemType).toBe(ArchitecturalItemTypes.objectType);
    });

    it('should always set origin to manual', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'Test Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.model3D,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.origin).toBe(OriginType.manual);
    });

    it('should set parentId from selected row', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'Test Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.parentId).toBe('parent-1');
    });

    it('should preserve jobModelId when parent origin is model3D', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: '3D Model Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.model3D,
          jobModelId: 'model-123',
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.jobModelId).toBe('model-123');
    });

    it('should preserve jobModelId when parent origin is varies', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'Mixed Origin Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.varies,
          jobModelId: 'model-456',
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.jobModelId).toBe('model-456');
    });

    it('should NOT set jobModelId when parent origin is manual', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'Manual Item',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
          jobModelId: 'model-789',
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.jobModelId).toBeUndefined();
    });

    it('should handle parent with no itemDescription', () => {
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: '',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.itemDescription).toBe(' (3)');
    });

    it('should handle empty data source', () => {
      mockDataSource.totalCount = jest.fn().mockReturnValue(0);
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: 'First Element',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(mockEvent.data.itemDescription).toBe('First Element (1)');
    });

    it('should set grid instance when new row is initialized', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'setNewRowGridInstance');
      component.parentId = 'parent-1';
      selectedRowsSignal.set([
        {
          id: 'parent-1',
          itemDescription: '',
          itemType: ArchitecturalItemTypes.objectType,
          estimateId: '1',
          origin: OriginType.manual,
        } as any,
      ]);

      component.gridOptions.onInitNewRow(mockEvent);

      expect(quantityTakeoffGridsNewRowManagementService.setNewRowGridInstance).toHaveBeenCalledWith(
        component.elementGrid.dxGrid.instance
      );
    });
  });

  describe('addElementToGrid', () => {
    it('should add a new row when add element to grid event is emitted from parent', async () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const addElementToGridSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.addElementToGrid$ = addElementToGridSubject.asObservable();
      createComponent();

      component.parentId = 'parent-1';
      const addRowSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'addRow');

      addElementToGridSubject.next('parent-1');
      await fixture.whenStable();

      expect(addRowSpy).toHaveBeenCalled();
    });

    it('should scroll element grid to top before adding a new row', async () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const addElementToGridSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.addElementToGrid$ = addElementToGridSubject.asObservable();
      createComponent();
      component.parentId = 'parent-1';
      component['parentGridScrollValue'] = 0;
      component['isGridInitialized'].set(true);

      const scrollToSpy = jest.fn();
      const mockScrollable = {
        scrollTo: scrollToSpy,
        scrollTop: jest.fn().mockReturnValue(0),
      };
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getScrollable').mockReturnValue(mockScrollable as any);
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
        load: jest.fn().mockResolvedValue(undefined),
      } as any);
      jest.spyOn(component.elementGrid.dxGrid.instance, 'option');
      jest.spyOn(component.elementGrid.dxGrid.instance, 'addRow');

      addElementToGridSubject.next('parent-1');
      await fixture.whenStable();

      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, left: 0 });
    });

    it('should edit new row as a batch when add element to grid event is emitted from parent', async () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const addElementToGridSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.addElementToGrid$ = addElementToGridSubject.asObservable();
      createComponent();

      component.parentId = 'parent-1';
      const optionSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'option');

      addElementToGridSubject.next('parent-1');
      await fixture.whenStable();

      expect(optionSpy).toHaveBeenCalledWith('editing.mode', 'batch');
    });

    it('should not add a new row when add element to grid event is emitted from other parent', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const addElementToGridSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.addElementToGrid$ = addElementToGridSubject.asObservable();
      createComponent();

      component.parentId = 'parent-1';
      const addRowSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'addRow');

      addElementToGridSubject.next('parent-2'); // Different parent ID

      expect(addRowSpy).not.toHaveBeenCalled();
    });

    it('should not add a new row when data source load fails', async () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const addElementToGridSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.addElementToGrid$ = addElementToGridSubject.asObservable();
      createComponent();

      component.parentId = 'parent-1';
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
      const addRowSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'addRow');
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getDataSource').mockReturnValue({
        load: jest.fn().mockRejectedValue(new Error('Load failed')),
        totalCount: () => 0,
      } as any);

      addElementToGridSubject.next('parent-1');
      await fixture.whenStable();

      expect(addRowSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to load element data source before adding row',
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });
  });

  describe('itemGridExpanded$', () => {
    it('should scroll to left and apply grid state when matching parentId is emitted', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const itemGridExpandedSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.itemGridExpanded$ = itemGridExpandedSubject.asObservable();
      createComponent();
      component.parentId = 'parent-1';
      component['isGridInitialized'].set(true);
      const scrollSpy = jest.fn();
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getScrollable').mockReturnValue({
        scrollTo: scrollSpy,
        scrollTop: jest.fn().mockReturnValue(0),
      } as any);
      const stateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');

      itemGridExpandedSubject.next('parent-1');

      expect(stateSpy).toHaveBeenCalled();
      expect(scrollSpy).toHaveBeenCalled();
    });

    it('should NOT scroll or apply grid state when a different parentId is emitted', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const itemGridExpandedSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.itemGridExpanded$ = itemGridExpandedSubject.asObservable();
      createComponent();
      component.parentId = 'parent-1';
      component['isGridInitialized'].set(true);
      const scrollSpy = jest.fn();
      jest.spyOn(component.elementGrid.dxGrid.instance, 'getScrollable').mockReturnValue({
        scrollTo: scrollSpy,
        scrollTop: jest.fn().mockReturnValue(0),
      } as any);
      const stateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');

      itemGridExpandedSubject.next('parent-2');

      expect(scrollSpy).not.toHaveBeenCalled();
      expect(stateSpy).not.toHaveBeenCalled();
    });

    it('should set doNotTriggerSelectionChange during state restoration to prevent onSelectionChanged from corrupting parentIsSelected', fakeAsync(() => {
      // This test verifies the fix for scenario 1:
      // When state() fires onSelectionChanged with empty selection (resetting the grid),
      // we must NOT let that call reset parentIsSelected to false.
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const itemGridExpandedSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.itemGridExpanded$ = itemGridExpandedSubject.asObservable();
      createComponent();
      component.parentId = 'parent-1';
      component['parentIsSelected'].set(true);
      component['isGridInitialized'].set(true);
      const facadeRowsSelectedSpy = jest.spyOn(TestBed.inject(QuantityTakeoffManagerFacade), 'rowsSelected');

      // Simulate state() firing onSelectionChanged with empty selection synchronously
      jest.spyOn(component.elementGrid.dxGrid.instance, 'state').mockImplementation(() => {
        // DevExtreme internally fires onSelectionChanged when state() resets selection
        component.gridOptions.onSelectionChanged({
          selectedRowsData: [],
          selectedRowKeys: [],
        } as any);
      });

      itemGridExpandedSubject.next('parent-1');
      tick(16);

      // onSelectionChanged should have been skipped (doNotTriggerSelectionChange was true)
      expect(facadeRowsSelectedSpy).not.toHaveBeenCalled();
      // parentIsSelected should still be true (not corrupted by the empty selection event)
      expect(component['parentIsSelected']()).toBe(true);
      // And selectAll should have been called to restore selection
      expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    }));

    it('should re-select all elements on re-expand when the parent was selected while collapsed', fakeAsync(() => {
      // Regression test: selecting the parent checkbox while collapsed, then re-expanding,
      // must re-apply selection AFTER state() resets it — not just on the component's first init.
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const itemGridExpandedSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.itemGridExpanded$ = itemGridExpandedSubject.asObservable();
      createComponent();
      component.parentId = 'parent-1';
      // Simulate parent was selected while collapsed (tracked via itemsSelected$ subscription)
      component['parentIsSelected'].set(true);
      // Simulate the component already having been initialized once (e.g. from an earlier expand)
      component['isGridInitialized'].set(true);

      itemGridExpandedSubject.next('parent-1'); // re-expand → calls applyGridStateAndSelection
      tick(16); // Flush requestAnimationFrame (typically ~16ms)

      expect(component.elementGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    }));

    it('should re-select specific elements on re-expand when only elements (not parent) were selected', fakeAsync(() => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const itemGridExpandedSubject = new Subject<string>();
      quantityTakeoffGridsCoordinatorService.itemGridExpanded$ = itemGridExpandedSubject.asObservable();
      selectedRowsSignal.set([{ id: 'elem-1', parentId: 'parent-1' }]);
      createComponent();
      component.parentId = 'parent-1';
      component['isGridInitialized'].set(true);

      itemGridExpandedSubject.next('parent-1');
      tick(16); // Flush requestAnimationFrame

      expect(component.elementGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['elem-1'], false);
    }));
  });

  describe('ngOnDestroy', () => {
    it('should complete the unsubscribe subject on destroy', () => {
      createComponent();
      const nextSpy = jest.spyOn(component['unsubscribe$'], 'next');

      component.ngOnDestroy();

      expect(nextSpy).toHaveBeenCalled();
    });
  });

  describe('activeAddTakeoffWorkflow', () => {
    it('should revert back to cell editing mode after add element is committed', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      const activeAddTakeoffWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.AddElement);
      quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$ = activeAddTakeoffWorkflowSubject.asObservable();
      createComponent();

      const optionSpy = jest
        .spyOn(component.elementGrid.dxGrid.instance, 'option')
        .mockImplementation((optionName: any) => {
          if (optionName === 'editing.mode') {
            return 'batch';
          }

          return undefined;
        });

      activeAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.None);

      expect(optionSpy).toHaveBeenCalledWith('editing.mode', 'cell');
    });
  });
});
