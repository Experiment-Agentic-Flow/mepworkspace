import { ComponentFixture, TestBed, tick, fakeAsync, whenStable } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';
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
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  QuantityTakeoffItem,
  OriginType,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { EditingStartEvent } from 'devextreme/ui/data_grid';

describe('TakeoffElementGridComponent', () => {
  let component: TakeoffElementGridComponent;
  let fixture: ComponentFixture<TakeoffElementGridComponent>;
  let actions$: Observable<any>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;

  const takeoffManagerFacade = MockService<QuantityTakeoffManagerFacade>(QuantityTakeoffManagerFacade);

  beforeEach(() => {
    // Create the Subject for the new observable
    // Set properties after creation
    (takeoffManagerFacade as any).selectedRowItem$ = of({
      id: '1',
      itemDescription: 'item',
      itemType: QuantityTakeoffItemType.other,
      estimateId: '1',
      origin: OriginType.manual,
    });

    // ADD THIS LINE - Mock the new addElementRequest$ observable
    (takeoffManagerFacade as any).addElementRequest$ = of(false);

    takeoffManagerFacade.rowSelected = jest.fn().mockImplementation(() => {
      return of(undefined);
    });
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

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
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
    getGridColumns: jest.fn().mockReturnValue([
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
    ]),
  });

  const estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: 'US customary units (feet, inches)',
  } as Estimate);

  beforeEach(async () => {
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
        RouterTestingModule,
      ],
      declarations: [TakeoffElementGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: QuantityTakeoffOPFSService, useFactory: () => quantityTakeoffOPFSServiceMock },
        { provide: TakeoffItemGridConfig, useFactory: () => takeoffItemGridConfigMock },
        provideMockStore(),
        provideMockActions(() => actions$),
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
    quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[{ id: '1' }]);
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
    fixture.detectChanges();

    component.elementGrid.dxGrid = <any>{
      instance: {
        columnOption: jest.fn(),
        refresh: jest.fn(),
        state: jest.fn(),
        deselectAll: jest.fn(),
        deselectRows: jest.fn(),
        getScrollable: jest.fn(() => ({
          scrollTo: jest.fn(),
        })),
        updateDimensions: jest.fn(),
        beginUpdate: jest.fn(),
        endUpdate: jest.fn(),
        on: jest.fn(),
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
          remoteOperations: expect.objectContaining({
            filtering: true,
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
    it('should add a new row to the grid when addElementRequest$ emits true', async () => {
      // 1. Change to async
      // Set up the Subject BEFORE creating the component
      const addElementRequest$ = new Subject<boolean>();
      (takeoffManagerFacade as any).addElementRequest$ = addElementRequest$;

      createComponent();
      fixture.detectChanges(); // Spy on the public grid API methods after component creation

      const addRowSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'addRow');
      const cellValueSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'cellValue');
      const repaintSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'repaint'); // Set up the component state needed for adding a row

      component.selectedRow = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      } as QuantityTakeoffItem;
      component.id = 'parent-1'; // Now emit true to trigger the subscription that was set up in ngOnInit

      addElementRequest$.next(true);

      // 2. Replace tick() with await fixture.whenStable()
      await fixture.whenStable();

      expect(addRowSpy).toHaveBeenCalled();
      expect(cellValueSpy).toHaveBeenCalled();
      expect(repaintSpy).toHaveBeenCalled();
    });

    it('should not add a row when addElementRequest$ emits false', fakeAsync(() => {
      const addElementRequest$ = new Subject<boolean>();
      (takeoffManagerFacade as any).addElementRequest$ = addElementRequest$;

      createComponent();
      fixture.detectChanges();

      const addRowSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'addRow');

      component.selectedRow = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      } as QuantityTakeoffItem;

      // Emit false - should not trigger row addition due to filter
      addElementRequest$.next(false);
      tick();

      expect(addRowSpy).not.toHaveBeenCalled();
    }));
  });

  describe('onGridRowSelectionChange', () => {
    let rowSelectedSpy: jest.SpyInstance;
    const itemsMock = jest.fn();
    const selectionEventComponentMock = {
      getDataSource: () => ({ items: itemsMock }),
    };
    let event;

    beforeEach(() => {
      rowSelectedSpy = jest.spyOn(TestBed.inject(QuantityTakeoffManagerFacade), 'rowSelected');
      rowSelectedSpy.mockClear();
      event = {
        selectedRowsData: [],
        currentDeselectedRowKeys: [],
        component: selectionEventComponentMock,
      };
    });

    it('should update the selected row data on change', () => {
      createComponent();
      component.isRowSelected = true;
      fixture.detectChanges();

      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };

      itemsMock.mockReturnValue([row]);
      event.selectedRowsData = [row];

      component.gridOptions.onSelectionChanged(event);

      expect(rowSelectedSpy).toHaveBeenCalledWith(row);
      expect(component.isRowSelected).toBeFalsy();
    });

    it('should not update selectedRow, if the isRowSelected is set to false', () => {
      createComponent();
      component.isRowSelected = false;
      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(event);

      expect(rowSelectedSpy).toHaveBeenCalledTimes(0);
    });

    it('should update the selected row data on change if the row is deselected', () => {
      createComponent();
      component.isRowSelected = false;
      component.isItemRowSelected = false;
      fixture.detectChanges();

      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };

      itemsMock.mockReturnValue([row]);
      event.currentDeselectedRowKeys = [row.id];

      component.gridOptions.onSelectionChanged(event);

      expect(rowSelectedSpy).toHaveBeenCalledWith(undefined);
      expect(component.isRowSelected).toBeFalsy();
    });

    it('should not update the selected row data on change if doNotTriggerOnSelectionChanged is set to true', () => {
      createComponent();
      component.isRowSelected = false;
      component.isItemRowSelected = false;
      component.doNotTriggerOnSelectionChanged = true;
      fixture.detectChanges();

      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };

      event.currentDeselectedRowKeys = [row.id];

      component.gridOptions.onSelectionChanged(event);

      expect(rowSelectedSpy).not.toHaveBeenCalled();
    });

    it('should emit isOnlyRemainingChild as true when only one item exists in the data source', () => {
      createComponent();
      component.isRowSelected = true;
      fixture.detectChanges();

      const mockDataSource = {
        items: jest.fn().mockReturnValue([{ id: '1', parentId: 'parent' }]),
      };

      const mockGridInstance = {
        getDataSource: jest.fn().mockReturnValue(mockDataSource),
      };

      const childDeletionStatusSpy = jest.spyOn(component.isOnlyRemainingElement, 'emit');

      const mockEvent = {
        component: mockGridInstance,
        selectedRowsData: [{ id: '1', parentId: 'parent' }],
      };

      component.gridOptions.onSelectionChanged(mockEvent as any);
      fixture.detectChanges();

      expect(childDeletionStatusSpy).toHaveBeenCalledWith(true);
    });

    it('should emit isOnlyRemainingChild as false when multiple items exist in the data source', () => {
      createComponent();
      component.isRowSelected = true;
      fixture.detectChanges();

      const mockDataSource = {
        items: jest.fn().mockReturnValue([
          { id: '1', parentId: 'parent' },
          { id: '2', parentId: 'parent' },
        ]),
      };

      const mockGridInstance = {
        getDataSource: jest.fn().mockReturnValue(mockDataSource),
      };

      const childDeletionStatusSpy = jest.spyOn(component.isOnlyRemainingElement, 'emit');

      const mockEvent = {
        component: mockGridInstance,
        selectedRowsData: [{ id: '1', parentId: 'parent' }],
      };

      component.gridOptions.onSelectionChanged(mockEvent as any);
      fixture.detectChanges();

      expect(childDeletionStatusSpy).toHaveBeenCalledWith(false);
    });

    it('should emit childDeletionStatus when selection changes with empty selectedRowsData array', () => {
      createComponent();
      component.isRowSelected = true;
      fixture.detectChanges();

      itemsMock.mockReturnValue([{ id: '1', parentId: 'parent' }]);

      const childDeletionStatusSpy = jest.spyOn(component.isOnlyRemainingElement, 'emit');

      component.gridOptions.onSelectionChanged(event);

      expect(childDeletionStatusSpy).toHaveBeenCalledWith(true);
    });

    it('should select the row and update the selected row data on clicking non-editable cells', () => {
      createComponent();
      fixture.detectChanges();

      const spy = jest.spyOn(component as any, `onSelectionChanged`);
      component.isRowSelected = false;
      component.isItemRowSelected = true;
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };
      var event = { currentDeselectedRowKeys: [], selectedRowsData: [row], component: selectionEventComponentMock };
      component.gridOptions.onSelectionChanged(event as any);

      expect(spy).toHaveBeenCalled();
      expect(quantityTakeoffManagerFacade.rowSelected).toHaveBeenCalledWith(row);
      expect(rowSelectedSpy).toHaveBeenCalledWith(row);
      expect(component.selectedRow).toEqual(row);
      expect(component.isRowSelected).toBeFalsy();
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
    it('should cancel editing when cell has annotation', () => {
      createComponent();
      fixture.detectChanges();

      const mockEvent = {
        data: {
          count: { hasAnnotation: true, value: 10 },
        },
        column: { name: 'count' },
        cancel: false,
      } as EditingStartEvent;

      component.gridOptions.onEditingStart(mockEvent);

      expect(mockEvent.cancel).toBe(true);
    });

    it('should not cancel editing when cell has no annotation', () => {
      createComponent();
      fixture.detectChanges();

      const mockEvent = {
        data: {
          dataType: 'number',
          count: { hasAnnotation: false, value: 10 },
        },
        column: { name: 'count' },
        cancel: false,
      } as EditingStartEvent;

      component.gridOptions.onEditingStart(mockEvent);

      expect(mockEvent.cancel).toBe(false);
    });

    it('should not cancel editing when column data is null', () => {
      createComponent();
      fixture.detectChanges();

      const mockEvent = {
        data: {
          dataType: 'number',
          count: null,
        },
        column: { name: 'count' },
        cancel: false,
      } as EditingStartEvent;

      component.gridOptions.onEditingStart(mockEvent);

      expect(mockEvent.cancel).toBe(false);
    });
  });

  describe('onCellPrepared', () => {
    it('should add read-only-cell class when cell has annotation', () => {
      createComponent();
      fixture.detectChanges();

      const mockCellElement = {
        classList: {
          add: jest.fn(),
        },
      };

      const mockEvent = {
        data: {
          count: { hasAnnotation: true, value: 10 },
        },
        column: { name: 'count' },
        cellElement: mockCellElement,
      } as any;

      component.gridOptions.onCellPrepared(mockEvent);

      expect(mockCellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
    });

    it('should not add read-only-cell class when cell has no annotation', () => {
      createComponent();
      fixture.detectChanges();

      const mockCellElement = {
        classList: {
          add: jest.fn(),
        },
      };

      const mockEvent = {
        data: {
          count: { hasAnnotation: false, value: 10 },
        },
        column: { name: 'count' },
        cellElement: mockCellElement,
      } as any;

      component.gridOptions.onCellPrepared(mockEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should not add read-only-cell class when column data is null', () => {
      createComponent();
      fixture.detectChanges();

      const mockCellElement = {
        classList: {
          add: jest.fn(),
        },
      };

      const mockEvent = {
        data: {
          count: null,
        },
        column: { name: 'count' },
        cellElement: mockCellElement,
      } as any;

      component.gridOptions.onCellPrepared(mockEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should not add read-only-cell class when data is undefined', () => {
      createComponent();
      fixture.detectChanges();

      const mockCellElement = {
        classList: {
          add: jest.fn(),
        },
      };

      const mockEvent = {
        data: undefined,
        column: { name: 'count' },
        cellElement: mockCellElement,
      } as any;

      component.gridOptions.onCellPrepared(mockEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should handle multiple columns with annotations independently', () => {
      createComponent();
      fixture.detectChanges();

      const mockCellElement1 = {
        classList: {
          add: jest.fn(),
        },
      };

      const mockCellElement2 = {
        classList: {
          add: jest.fn(),
        },
      };

      const mockEvent1 = {
        data: {
          count: { hasAnnotation: true, value: 10 },
          area: { hasAnnotation: false, value: 20 },
        },
        column: { name: 'count' },
        cellElement: mockCellElement1,
      } as any;

      const mockEvent2 = {
        data: {
          count: { hasAnnotation: true, value: 10 },
          area: { hasAnnotation: false, value: 20 },
        },
        column: { name: 'area' },
        cellElement: mockCellElement2,
      } as any;

      component.gridOptions.onCellPrepared(mockEvent1);
      component.gridOptions.onCellPrepared(mockEvent2);

      expect(mockCellElement1.classList.add).toHaveBeenCalledWith('read-only-cell');
      expect(mockCellElement2.classList.add).not.toHaveBeenCalled();
    });
  });

  describe('deSelecting the rows', () => {
    it('should clear the Takeoff Element selection if the user has clicked Takeoff Item', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: null,
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
      component.ngOnInit();

      expect(component.elementGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
    });

    it('should not clear the Takeoff Element selection if the user has clicked Takeoff Element itself', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '2',
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
      component.ngOnInit();

      expect(component.elementGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(0);
    });

    it('should clear the current Takeoff Element selection if the user has clicked another Takeoff Element', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '2',
      };
      let selectedRow = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '22',
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>selectedRow);
      component.ngOnInit();

      expect(component.elementGrid.dxGrid.instance.deselectRows).toHaveBeenCalledTimes(1);
    });
  });

  describe('scrollLeft', () => {
    it('grid should scroll according to the master grid scroll', () => {
      createComponent();
      fixture.detectChanges();
      component.scrollLeft = 10;
      const scrollSpy = jest.fn();
      jest
        .spyOn(component.elementGrid.dxGrid.instance, 'getScrollable')
        .mockReturnValueOnce({ scrollTo: scrollSpy } as any);

      component.elementGrid.gridOptions.onContentReady({} as any);

      expect(scrollSpy).toHaveBeenCalledWith({ left: 10 });
    });
  });

  describe('onChanges', () => {
    const mockGridState = {
      columns: [{ dataField: 'column1', visibleWidth: 'auto', width: 100, visibleIndex: 0, visible: true }],
    };

    // let addRowSpy: jest.SpyInstance;
    // let getDataSourceSpy: jest.SpyInstance;

    // beforeEach(() => {
    //   // Create spies for the public side effects
    //   addRowSpy = jest.fn();
    //   getDataSourceSpy = jest.fn().mockReturnValue({
    //     load: jest.fn().mockResolvedValue(undefined),
    //     items: jest.fn().mockReturnValue([]),
    //     totalCount: () => 0,
    //   });
    // });

    it('should call setGridState when gridState changes', () => {
      createComponent();
      const setGridStateSpy = jest.spyOn(component as any, 'setGridState');

      const changes = {
        gridState: {
          currentValue: mockGridState,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      component.ngOnChanges(changes);

      expect(setGridStateSpy).toHaveBeenCalled();
    });

    it('should not call setGridState if gridState has not changed', () => {
      createComponent();
      const setGridStateSpy = jest.spyOn(component as any, 'setGridState');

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

      expect(setGridStateSpy).not.toHaveBeenCalled();
    });

    it('should call setGridState if gridState has changed even if deeply nested values', () => {
      createComponent();
      const setGridStateSpy = jest.spyOn(component as any, 'setGridState');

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

      expect(setGridStateSpy).toHaveBeenCalled();
    });
    //   const flushPromises = () => new Promise<void>((resolve) => setImmediate(resolve));
    //   it('should trigger add row when shouldAddElement changes to true', async () => {
    //     createComponent();

    //     const addRowSpy = jest.fn(() => {});
    //     const loadSpy = jest.fn(() => Promise.resolve());
    //     const itemsSpy = jest.fn(() => []);
    //     const getDataSourceSpy = jest.fn(() => ({
    //       load: loadSpy,
    //       items: itemsSpy,
    //       totalCount: () => 0,
    //     }) as any);

    //     component.elementGrid.dxGrid.instance = {
    //       ...component.elementGrid.dxGrid.instance,
    //       addRow: addRowSpy,
    //       cellValue: jest.fn(),
    //       repaint: jest.fn(),
    //       getDataSource: getDataSourceSpy,
    //     };

    //     component.ngOnChanges({
    //       shouldAddElement: {
    //         currentValue: true,
    //         previousValue: false,
    //         firstChange: false,
    //         isFirstChange: () => false,
    //       },
    //     });

    //     await flushPromises();

    //     expect(getDataSourceSpy).toHaveBeenCalled();
    //     expect(loadSpy).toHaveBeenCalled();
    //     expect(addRowSpy).toHaveBeenCalled();
    //   });

    //   it('should NOT trigger add row when shouldAddElement does not change', fakeAsync(() => {
    //     createComponent();
    // component.elementGrid.dxGrid.instance = { ...component.elementGrid.dxGrid.instance, addRow: addRowSpy };

    //     const changes: any = {
    //       gridState: {
    //         // some other change
    //         currentValue: {},
    //         previousValue: null,
    //         firstChange: true,
    //         isFirstChange: () => true,
    //       },
    //     };

    //     component.ngOnChanges(changes);
    //     tick();

    //     expect(addRowSpy).not.toHaveBeenCalled();
    //   }));

    //   it('should NOT trigger add row when shouldAddElement changes to false', fakeAsync(() => {
    //     createComponent();
    // component.elementGrid.dxGrid.instance = { ...component.elementGrid.dxGrid.instance, addRow: addRowSpy };

    //     const changes: any = {
    //       shouldAddElement: {
    //         currentValue: false,
    //         previousValue: true,
    //         firstChange: false,
    //         isFirstChange: () => false,
    //       },
    //     };

    //     component.ngOnChanges(changes);
    //     tick();

    //     expect(addRowSpy).not.toHaveBeenCalled();
    //   }));
  });

  describe('setGridState', () => {
    it('should set state and update column options in setGridState', () => {
      createComponent();
      component.gridState = {
        columns: [
          {
            dataField: 'column1',
            visibleWidth: 'auto',
            width: 100,
          },
          {
            dataField: 'column2',
            visibleWidth: 200,
          },
        ],
      };

      const stateSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'state');
      const columnOptionSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'columnOption');

      component['setGridState']();

      expect(stateSpy).toHaveBeenCalledWith(component.gridState);
      expect(columnOptionSpy).toHaveBeenCalledWith('column1', 'width', 100);
      expect(columnOptionSpy).toHaveBeenCalledWith('column2', 'width', 200);
    });

    it('should use visibleWidth if not set to auto', () => {
      createComponent();
      component.gridState = {
        columns: [
          {
            dataField: 'column1',
            visibleWidth: 150, // Not 'auto'
            width: 100,
          },
        ],
      };

      const columnOptionSpy = jest.spyOn(component.elementGrid.dxGrid.instance, 'columnOption');

      component['setGridState']();

      expect(columnOptionSpy).toHaveBeenCalledWith('column1', 'width', 150);
    });
  });

  describe('handleAddManualElementToItem', () => {
    let addRowSpy: jest.SpyInstance;
    let cellValueSpy: jest.SpyInstance;
    let repaintSpy: jest.SpyInstance;
    let getDataSourceSpy: jest.SpyInstance;
    let loadSpy: jest.SpyInstance;
    let itemsSpy: jest.SpyInstance;
    let scrollToSpy: jest.SpyInstance;
    let getScrollableSpy: jest.SpyInstance;

    beforeEach(() => {
      createComponent();
      fixture.detectChanges();

      addRowSpy = jest.fn();
      cellValueSpy = jest.fn();
      repaintSpy = jest.fn();
      scrollToSpy = jest.fn();
      itemsSpy = jest.fn().mockReturnValue([
        { id: '1', itemDescription: 'Element 1' },
        { id: '2', itemDescription: 'Element 2' },
      ]);
      loadSpy = jest.fn().mockResolvedValue(undefined);
      getScrollableSpy = jest.fn().mockReturnValue({
        scrollTo: scrollToSpy,
      });
      getDataSourceSpy = jest.fn().mockReturnValue({
        load: loadSpy,
        items: itemsSpy,
        totalCount: () => 2, // Mock totalCount for calculation
      });

      component.elementGrid.dxGrid = {
        instance: {
          ...component.elementGrid.dxGrid.instance,
          addRow: addRowSpy,
          cellValue: cellValueSpy,
          repaint: repaintSpy,
          getDataSource: getDataSourceSpy,
          getScrollable: getScrollableSpy,
        },
      } as any;
    });

    async function callHandler(parentItem: any) {
      component.selectedRow = parentItem as any;
      await (component as any).handleAddManualElementToItem();
      await fixture.whenStable();
    }

    it('should load data source before adding a new row', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';

      await callHandler(parentItem);

      expect(getDataSourceSpy).toHaveBeenCalled();
      expect(loadSpy).toHaveBeenCalled();
    });

    it('should scroll element grid to top when adding a new element', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';
      component.parentGridScrollValue = 100; // Simulate scrolled position

      await callHandler(parentItem);

      expect(getScrollableSpy).toHaveBeenCalled();
      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, left: 100 });
    });

    it('should handle data source load failure and log error', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const loadError = new Error('Failed to load data');
      loadSpy.mockRejectedValue(loadError); // Make the load fail

      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';

      await callHandler(parentItem);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to load element data source before adding row', loadError);
      expect(addRowSpy).not.toHaveBeenCalled(); // Should not proceed
      consoleErrorSpy.mockRestore();
    });

    it('should calculate new element number using totalCount', async () => {
      // itemsSpy is mocked to return 2 items
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';

      await callHandler(parentItem);

      // totalCount() returns 2, so newElementNumber should be 3
      expect(cellValueSpy).toHaveBeenCalledWith(0, 'itemDescription', 'Test Item (3)');
    });

    it('should calculate new element number using items().length if totalCount is missing', async () => {
      getDataSourceSpy.mockReturnValue({
        load: loadSpy,
        items: itemsSpy,
      });

      itemsSpy.mockReturnValue([
        { id: '1', itemDescription: 'Element 1' },
        { id: '2', itemDescription: 'Element 2' },
        { id: '3', itemDescription: 'Element 3' },
      ]);

      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';
      await callHandler(parentItem);

      expect(itemsSpy).toHaveBeenCalled();
      expect(cellValueSpy).toHaveBeenCalledWith(0, 'itemDescription', 'Test Item (4)');
    });

    it('should add a row to the grid', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';
      await callHandler(parentItem);
      expect(addRowSpy).toHaveBeenCalled();
    });

    it('should set itemType from parent item', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';
      await callHandler(parentItem);
      expect(cellValueSpy).toHaveBeenCalledWith(0, 'itemType', QuantityTakeoffItemType.other);
    });

    it('should set empty string when itemType is empty or null', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: '',
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';
      await callHandler(parentItem);
      expect(cellValueSpy).toHaveBeenCalledWith(0, 'itemType', '');
    });

    it('should always set origin to manual regardless of parent origin', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.model3D, // parent has different origin
      };

      component.id = 'parent-1';
      await callHandler(parentItem);
      expect(cellValueSpy).toHaveBeenCalledWith(0, 'origin', OriginType.manual);
    });

    it('should repaint the grid after adding row', async () => {
      const parentItem = {
        id: 'parent-1',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: '1',
        origin: OriginType.manual,
      };

      component.id = 'parent-1';
      await callHandler(parentItem);
      expect(repaintSpy).toHaveBeenCalled();
    });
  });
});
