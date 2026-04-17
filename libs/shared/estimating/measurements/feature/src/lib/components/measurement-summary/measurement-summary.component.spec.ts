import { ElementRef, provideZoneChangeDetection, Signal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  MeasurementsDataAccessModule,
  MeasurementsFacade,
} from '@hcworkspace/shared/estimating/measurements/data-access';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ColumnPickerItem, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import CustomStore from 'devextreme/data/custom_store';
import dxDataGrid, { Column, ContextMenuPreparingEvent, InitializedEvent } from 'devextreme/ui/data_grid';
import { Workbook } from 'exceljs';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import {
  MeasurementRowData,
  measurementSummary_grid_settingsKey,
  measurementSummary_hiddenColumns_settingsKey,
  measurementSummary_showOnlyFromCurrentDrawing_settingsKey,
  MeasurementSummaryComponent,
} from './measurement-summary.component';

describe('MeasurementSummaryComponent', () => {
  let component: MeasurementSummaryComponent;
  let fixture: ComponentFixture<MeasurementSummaryComponent>;
  let annotationLayersApi: AnnotationLayersApi;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let measurementsFacade: MeasurementsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let userSettingsApi: UserSettingsApi;
  let mepToastService: MepToastService;

  beforeEach(async () => {
    annotationLayersApi = MockService(AnnotationLayersApi, {
      layers$: EMPTY,
    });

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings: signal([]),
      selectedDrawing: signal({ id: 'drawing-id' } as Drawing),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
    });

    measurementsFacade = MockService(MeasurementsFacade, {
      selectedEstimateMeasurements: signal([]),
      measurementIdToSelect$: EMPTY,
    });
    spyOnAllFunctions(measurementsFacade);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByMeasurementIdsOnDrawing: jest.fn().mockName('selectAnnotationsByMeasurementIdsOnDrawing'),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: (_key, defaultValue) => signal(defaultValue),
      userSettings: jest.fn().mockReturnValue({}),
      updateUserSettings: jest.fn(),
    });

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    await TestBed.configureTestingModule({
      imports: [
        MeasurementSummaryComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(SharedUserInterfaceMepGridModule),
        MockModule(MeasurementsDataAccessModule),
      ],
      providers: [
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MeasurementsFacade, useValue: measurementsFacade },
        { provide: MepToastService, useValue: mepToastService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(MeasurementSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should selected the measurement when the measurementIdToSelect$ emits', () => {
    const measurementId = 'measurement-id';
    const measurementIdToSelectSubject = new Subject<string>();
    measurementsFacade.measurementIdToSelect$ = measurementIdToSelectSubject.asObservable();
    const component = {
      columnOption: jest.fn().mockName('columnOption') as any,
      selectRows: jest.fn().mockName('selectRows') as any,
      navigateToRow: jest.fn().mockName('navigateToRow') as any,
    } as dxDataGrid;

    createComponent().onMepGridInit({ component });
    fixture.detectChanges();

    measurementIdToSelectSubject.next(measurementId);

    expect(component.selectRows).toHaveBeenCalledExactlyOnceWith([measurementId], false);
    expect(component.navigateToRow).toHaveBeenCalledExactlyOnceWith(measurementId);
  });

  describe('gridOptions', () => {
    beforeEach(() => {
      drawingsApi.allActiveDrawings = signal([{ id: 'drawing-id', name: 'drawing-name' } as Drawing]);
      annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'test-measurement-id',
            layerId: 'layer-id',
            itemDescription: 'item-description',
            annotationDescription: 'annotation-description',
            length: 5,
            count: 6,
            area: 7,
            groupType: AnnotationGroupType.lengthTakeoff,
            isLinked: true,
            drawingIds: ['drawing-id'],
            userName: 'user-name',
            workspaceNames: ['The Workspace'],
          } as Measurement,
        ])
      );
    });

    it('should contain the grid options', () => {
      createComponent();

      const gridOptions = component.gridOptions();
      expect(gridOptions.selection.mode).toEqual('single');
      expect(gridOptions.editing.mode).toEqual('cell');
      expect(gridOptions.sorting.mode).toEqual('multiple');
      expect(gridOptions.scrolling.mode).toEqual('virtual');
      expect(gridOptions.rowDragging).toEqual({
        allowReordering: false,
        allowDropInsideItem: false,
        showDragIcons: false,
      });
      expect(gridOptions.stateStoring.enabled).toEqual(true);
      expect(gridOptions.stateStoring.type).toEqual('custom');
      expect(gridOptions.filterRow.visible).toEqual(true);
      expect(gridOptions.filterRow.showOperationChooser).toEqual(true);
      expect(gridOptions.showContextMenu).toEqual(true);
      expect(gridOptions.showSortMenuItems).toEqual(true);
    });

    describe('stateStoring', () => {
      it('should save grid state to user settings using the measurement summary storage key and the configured stateParts', () => {
        createComponent();

        const state = {
          columns: [{ dataField: 'layerId', visibleIndex: 0, visible: true, width: 100 }],
          filterValues: [[['layerId', '=', 'test-layer']]],
          filterPanel: { filterEnabled: true },
          selectedRowKeys: ['key1'],
          searchText: 'text',
          pageIndex: 5,
        };

        component.gridOptions().stateStoring.customSave(state);

        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(measurementSummary_grid_settingsKey, {
          columns: [{ dataField: 'layerId', visibleIndex: 0, visible: true, width: 100 }],
          filterValues: [[['layerId', '=', 'test-layer']]],
          filterPanel: { filterEnabled: true },
        });
      });

      it('should load grid state from user settings using the measurement summary storage key when column count matches', () => {
        const storedColumns = Array.from({ length: 13 }, (_, i) => ({ dataField: `col${i}` }));
        const storedState = { columns: storedColumns, filterValues: null };
        jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
          [measurementSummary_grid_settingsKey]: storedState,
        });

        createComponent();

        const loaded = component.gridOptions().stateStoring.customLoad();

        expect(userSettingsApi.userSettings).toHaveBeenCalled();
        expect(loaded).toEqual(storedState);
      });

      it('should return undefined from custom load when no state is stored for the grid', () => {
        jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({});

        createComponent();

        const loaded = component.gridOptions().stateStoring.customLoad();

        expect(loaded).toBeUndefined();
      });
    });

    it('should use the same reference to sorting options even if data source changes so that mep-grid does not flicker (scenario of HON-33255)', () => {
      const measurements = signal([]);
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(measurements);

      createComponent();
      const initialSorting = component.gridOptions().sorting;

      // Simulate a change in data source
      measurements.set([
        {
          id: 'test-measurement-id',
          layerId: 'layer-id',
          itemDescription: 'item-description',
          annotationDescription: 'annotation-description',
          length: 5,
          count: 6,
          area: 7,
          groupType: AnnotationGroupType.lengthTakeoff,
          isLinked: true,
          drawingIds: ['drawing-id'],
          userName: 'user-name',
          workspaceNames: ['The Workspace'],
        } as Measurement,
      ]);

      expect(component.gridOptions().sorting).toBe(initialSorting);
    });

    describe('dataSource', () => {
      [
        {
          measurementSystem: MeasurementSystem.MetricScale,
          isLinked: true,
          uomExpected: 'measurements.summary.meter',
          isLinkedExpected: 'measurements.summary.yes',
        },
        {
          measurementSystem: MeasurementSystem.UsScale,
          isLinked: false,
          uomExpected: 'measurements.summary.feet',
          isLinkedExpected: 'measurements.summary.no',
        },
      ].forEach(({ measurementSystem, isLinked, uomExpected, isLinkedExpected }) => {
        it('should contain the measurement data for the rows', async () => {
          estimatesApi.selectedEstimate$ = of({ measurementSystem } as Estimate);
          jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
            signal([
              {
                id: 'test-measurement-id',
                layerId: 'layer-id',
                itemDescription: 'item-description',
                annotationDescription: 'annotation-description',
                length: 5,
                count: 6,
                area: 7,
                groupType: AnnotationGroupType.lengthTakeoff,
                isLinked,
                drawingIds: ['drawing-id'],
                userName: 'user-name',
                workspaceNames: ['The Workspace'],
              } as Measurement,
            ])
          );

          createComponent();

          const data = await loadGridDataSource();

          expect(data).toEqual([
            {
              id: 'test-measurement-id',
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              type: 'measurements.summary.length',
              uom: uomExpected,
              isLinked: isLinkedExpected,
              drawingName: 'drawing-name',
              userName: 'user-name',
              drawingId: 'drawing-id',
              workspaceName: 'The Workspace',
            } as MeasurementRowData,
          ]);
        });
      });

      it('should filter out measurements that are not from the current drawing when showOnlyFromCurrentDrawing is set', async () => {
        drawingsApi.allActiveDrawings = signal([{ id: 'drawing-id', name: 'drawing-name' } as Drawing]);
        drawingsApi.selectedDrawing = signal({ id: 'drawing-id' } as Drawing);
        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              id: 'test-measurement-id-1',
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: true,
              drawingIds: ['drawing-id'],
              userName: 'user-name',
              workspaceNames: ['The Workspace'],
            } as Measurement,
            {
              id: 'test-measurement-id-2',
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: true,
              drawingIds: ['other-drawing-id'],
              userName: 'user-name',
              workspaceNames: ['The Workspace'],
            } as Measurement,
          ])
        );
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === measurementSummary_showOnlyFromCurrentDrawing_settingsKey) {
            return signal(true);
          }
          return signal(defaultValue);
        });

        createComponent();

        const data = await loadGridDataSource();

        expect(data).toEqual([
          {
            id: 'test-measurement-id-1',
            layerId: 'layer-id',
            itemDescription: 'item-description',
            annotationDescription: 'annotation-description',
            length: 5,
            count: 6,
            area: 7,
            type: 'measurements.summary.length',
            uom: 'measurements.summary.meter',
            isLinked: 'measurements.summary.yes',
            drawingName: 'drawing-name',
            userName: 'user-name',
            drawingId: 'drawing-id',
            workspaceName: 'The Workspace',
          } as MeasurementRowData,
        ]);
      });

      it('should filter out measurements that are not found in the active drawings', async () => {
        drawingsApi.allActiveDrawings = signal([{ id: 'drawing-id-active', name: 'drawing-name' } as Drawing]);

        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              id: 'test-measurement-id-1',
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: true,
              drawingIds: ['drawing-id-active'],
              userName: 'user-name',
              workspaceNames: ['The Workspace 1'],
            } as Measurement,
            {
              id: 'test-measurement-id-2',
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: true,
              drawingIds: ['drawing-id-inactive'],
              userName: 'user-name',
              workspaceNames: ['The Workspace 2'],
            } as Measurement,
          ])
        );

        createComponent();

        const data = await loadGridDataSource();

        expect(data).toEqual([
          {
            annotationDescription: 'annotation-description',
            area: 7,
            count: 6,
            drawingId: 'drawing-id-active',
            drawingName: 'drawing-name',
            id: 'test-measurement-id-1',
            isLinked: 'measurements.summary.yes',
            itemDescription: 'item-description',
            layerId: 'layer-id',
            length: 5,
            type: 'measurements.summary.length',
            uom: 'measurements.summary.meter',
            userName: 'user-name',
            workspaceName: 'The Workspace 1',
          },
        ]);
      });

      it('should handle row updates by patching measurement', async () => {
        createComponent();

        const dataSource = getGridDataSource();

        await dataSource.update('test-measurement-id', { length: 10 });

        expect(measurementsFacade.patchMeasurementById).toHaveBeenCalledWith('test-measurement-id', { length: 10 });
      });

      it('should handle measurements with multiple drawingIds correctly', async () => {
        // Setup test data with multiple drawings
        const testDrawings = [
          { id: 'draw1', name: 'First Drawing', numberText: 'A-101' } as Drawing,
          { id: 'draw2', name: 'Second Drawing', numberText: 'B-202' } as Drawing,
          { id: 'draw3', name: 'Third Drawing', numberText: null } as Drawing,
        ];

        // Create component with mock data
        drawingsApi.allActiveDrawings = signal(testDrawings);
        annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
        estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);

        // Setup measurement with multiple drawing IDs - should use first one in array for display
        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              id: 'measurement-multi',
              layerId: 'layer-id',
              itemDescription: 'Multi Drawing Item',
              annotationDescription: 'Multi Drawing Annotation',
              length: 10,
              count: 1,
              area: 100,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: true,
              drawingIds: ['draw1', 'draw2', 'draw3'], // Multiple drawing IDs
              userName: 'user1',
              workspaceNames: ['The Workspace'],
            } as Measurement,
          ])
        );

        createComponent();

        const data = await loadGridDataSource();

        // Should use the first drawing ID with its formatted name (with numberText)
        expect(data[0].drawingName).toBe('A-101 - First Drawing');
        expect(data[0].drawingId).toBe('draw1');
      });

      it('should ensure null numberText values are handled properly in dataSource', async () => {
        // Setup test data with null numberText
        const testDrawings = [
          { id: 'draw1', name: 'Drawing With Null', numberText: null } as Drawing,
          { id: 'draw2', name: 'Drawing With Undefined' } as Drawing, // numberText is undefined
        ];

        drawingsApi.allActiveDrawings = signal(testDrawings);
        annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
        estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);

        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              id: 'measurement1',
              layerId: 'layer-id',
              groupType: AnnotationGroupType.lengthTakeoff,
              drawingIds: ['draw1'],
              workspaceNames: ['The Workspace'],
            } as Measurement,
            {
              id: 'measurement2',
              layerId: 'layer-id',
              groupType: AnnotationGroupType.areaTakeoff,
              drawingIds: ['draw2'],
              workspaceNames: ['The Workspace'],
            } as Measurement,
          ])
        );

        createComponent();
        const data = await loadGridDataSource();

        // Should use just the drawing name when numberText is null/undefined
        expect(data[0].drawingName).toBe('Drawing With Null');
        expect(data[1].drawingName).toBe('Drawing With Undefined');
      });
    });

    describe('columns', () => {
      it('should have the sortIndex set correctly', () => {
        createComponent();

        const gridOptions = component.gridOptions();
        const layerIdColumn = gridOptions.columns.find((column) => column.dataField === 'layerId');
        const itemDescriptionColumn = gridOptions.columns.find((column) => column.dataField === 'itemDescription');
        const annotationDescriptionColumn = gridOptions.columns.find(
          (column) => column.dataField === 'annotationDescription'
        );
        const drawingNameColumn = gridOptions.columns.find((column) => column.dataField === 'drawingName');

        expect(layerIdColumn.sortIndex).toEqual(1);
        expect(itemDescriptionColumn.sortIndex).toEqual(2);
        expect(annotationDescriptionColumn.sortIndex).toEqual(3);
        expect(drawingNameColumn.sortIndex).toEqual(4);
      });

      it('should have allowEditing set correctly', () => {
        createComponent();

        const columns = component.gridOptions().columns;
        const layerIdColumn = columns.find((column) => column.dataField === 'layerId');
        const annotationDescriptionColumn = columns.find((column) => column.dataField === 'annotationDescription');

        const editableColumns = columns.filter((column) => column.allowEditing);

        expect(editableColumns).toEqual([layerIdColumn, annotationDescriptionColumn]);
      });

      it('should have lookup set correctly', async () => {
        createComponent();

        const columns = component.gridOptions().columns;
        const layerIdColumn = columns.find((column) => column.dataField === 'layerId');

        const layerDisplayValue = (layerIdColumn.lookup.dataSource as Signal<LayerNode[]>)().find(
          (layer) => layer[layerIdColumn.lookup.valueExpr] === 'layer-id'
        )?.[layerIdColumn.lookup.displayExpr as string];

        expect(layerDisplayValue).toBe('layer-name');
      });

      it('should have the calculateDisplayValue set by rule', () => {
        createComponent();

        const gridOptions = component.gridOptions();
        const quantityColumn = gridOptions.columns.find((column) => column.caption === 'measurements.summary.quantity');
        const countColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'count');
        const lengthColumn = quantityColumn.columns.find(
          (column) => (column as Column<any, any>).dataField === 'length'
        );
        const areaColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'area');

        expect((countColumn as any).calculateDisplayValue({ count: 5 })).toEqual(5);
        expect((countColumn as any).calculateDisplayValue({})).toEqual('');

        expect((lengthColumn as any).calculateDisplayValue({ length: 5 })).toEqual('5.00');
        expect((lengthColumn as any).calculateDisplayValue({})).toEqual('');

        expect((areaColumn as any).calculateDisplayValue({ area: 5 })).toEqual('5.00');
        expect((areaColumn as any).calculateDisplayValue({})).toEqual('');
      });

      it('should have the calculateSortValue set by rule', () => {
        createComponent();

        const gridOptions = component.gridOptions();
        const layerIdColumn = gridOptions.columns.find((column) => column.dataField === 'layerId');
        const quantityColumn = gridOptions.columns.find((column) => column.caption === 'measurements.summary.quantity');
        const lengthColumn = quantityColumn.columns.find(
          (column) => (column as Column<any, any>).dataField === 'length'
        );
        const areaColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'area');

        expect((layerIdColumn as any).calculateSortValue({ layerId: 'layer-id' })).toEqual('layer-name');
        expect((lengthColumn as any).calculateSortValue({ length: 5 })).toEqual(5);
        expect((areaColumn as any).calculateSortValue({ area: 5 })).toEqual(5);
      });

      [
        { drawingName1: 'DrawingName1', drawingName2: 'DrawingName2', expectedResult: -1 },
        { drawingName1: undefined, drawingName2: 'drawingName', expectedResult: -1 },
        { drawingName1: 'DrawingName2', drawingName2: 'DrawingName1', expectedResult: 1 },
        { drawingName1: 'drawingName', drawingName2: undefined, expectedResult: 1 },
        { drawingName1: 'DrawingName', drawingName2: 'DrawingName', expectedResult: 0 },
        { drawingName1: 'drawingName', drawingName2: 'DrawingName', expectedResult: 0 },
        { drawingName1: 'DrawingName', drawingName2: 'drawingName', expectedResult: 0 },
      ].forEach(({ drawingName1, drawingName2, expectedResult }) => {
        it('should have the sortingMethod set by rule', () => {
          createComponent();

          const gridOptions = component.gridOptions();
          const drawingNameColumn = gridOptions.columns.find((column) => column.dataField === 'drawingName');

          expect((drawingNameColumn as any).sortingMethod(drawingName1, drawingName2)).toEqual(expectedResult);
        });
      });

      it('should handle sorting of drawing names with numberText prefix correctly', () => {
        // Setup test data with various drawing names and numberText values
        const testDrawings = [
          { id: 'draw1', name: 'Z Drawing', numberText: 'A-101' } as Drawing, // Alphabetically Z, but numberText is A-101
          { id: 'draw2', name: 'A Drawing', numberText: 'Z-202' } as Drawing, // Alphabetically A, but numberText is Z-202
          { id: 'draw3', name: 'M Drawing', numberText: '' } as Drawing, // No numberText
        ];

        // Create component with mock data
        drawingsApi.allActiveDrawings = signal(testDrawings);
        createComponent();

        // Get sorting method from the column
        const gridOptions = component.gridOptions();
        const drawingNameColumn = gridOptions.columns.find((column) => column.dataField === 'drawingName');
        const sortingMethod: any = drawingNameColumn.sortingMethod;

        // Verify sorting behavior for formatted drawing names
        const nameA = 'A-101 - Z Drawing';
        const nameB = 'Z-202 - A Drawing';
        const nameC = 'M Drawing';

        // Should sort by the full formatted string, not just the drawing name part
        expect(sortingMethod(nameA, nameB)).toBeLessThan(0); // A-101 comes before Z-202
        expect(sortingMethod(nameB, nameA)).toBeGreaterThan(0); // Z-202 comes after A-101
        expect(sortingMethod(nameA, nameC)).toBeLessThan(0); // A-101 comes before M (alphabetically)
        expect(sortingMethod(nameC, nameB)).toBeLessThan(0); // M comes before Z-202
      });

      it('should set the visibility of columns with values from user settings', async () => {
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === measurementSummary_hiddenColumns_settingsKey) {
            return signal(['isLinked']);
          }
          return signal(defaultValue);
        });
        const columnOption = jest.fn().mockName('columnOption');

        createComponent().onMepGridInit({ component: { columnOption: columnOption as any } } as InitializedEvent);
        fixture.detectChanges();

        expect(columnOption).toHaveBeenCalledWith('isLinked', 'visible', false);
        expect(columnOption).toHaveBeenCalledWith('type', 'visible', true);
      });

      it(`should set the visibility of 'Item Description' and 'Linked' columns with false if data source does not contain takeoffs`, () => {
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === measurementSummary_hiddenColumns_settingsKey) {
            return signal([]);
          }
          return signal(defaultValue);
        });
        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: false,
              drawingIds: ['drawing-id'],
              userName: 'user-name',
              workspaceNames: ['The Workspace'],
            } as Measurement,
          ])
        );
        const columnOption = jest.fn().mockName('columnOption');

        createComponent().onMepGridInit({ component: { columnOption: columnOption as any } } as InitializedEvent);
        fixture.detectChanges();

        expect(columnOption).toHaveBeenCalledWith('isLinked', 'visible', false);
        expect(columnOption).toHaveBeenCalledWith('itemDescription', 'visible', false);
        expect(columnOption).toHaveBeenCalledWith('type', 'visible', true);
      });

      it(`should display 'Item Description' and 'Linked' columns if measurement summary data source contains takeoffs`, () => {
        createComponent();

        const gridOptions = component.gridOptions();
        const itemDescriptionColumn = gridOptions.columns.find(
          (column) => column.dataField === 'itemDescription'
        ) as Column<any, any>;
        const isLinkedColumn = gridOptions.columns.find((column) => column.dataField === 'isLinked') as Column<
          any,
          any
        >;

        expect(itemDescriptionColumn.visible).toEqual(true);
        expect(isLinkedColumn.visible).toEqual(true);
      });

      it(`should not display 'Item Description' and 'Linked' columns if measurement summary data source does not contains takeoffs`, () => {
        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              layerId: 'layer-id',
              itemDescription: 'item-description',
              annotationDescription: 'annotation-description',
              length: 5,
              count: 6,
              area: 7,
              groupType: AnnotationGroupType.lengthTakeoff,
              isLinked: false,
              drawingIds: ['drawing-id'],
              userName: 'user-name',
              workspaceNames: ['The Workspace'],
            } as Measurement,
          ])
        );

        createComponent();

        const gridOptions = component.gridOptions();
        const itemDescriptionColumn = gridOptions.columns.find(
          (column) => column.dataField === 'itemDescription'
        ) as Column<any, any>;
        const isLinkedColumn = gridOptions.columns.find((column) => column.dataField === 'isLinked') as Column<
          any,
          any
        >;

        expect(itemDescriptionColumn.visible).toEqual(false);
        expect(isLinkedColumn.visible).toEqual(false);
      });

      it('should have the width set correctly', () => {
        createComponent();

        const gridOptions = component.gridOptions();
        const itemDescriptionColumn = gridOptions.columns.find((column) => column.dataField === 'itemDescription');
        const annotationDescriptionColumn = gridOptions.columns.find(
          (column) => column.dataField === 'annotationDescription'
        );
        expect(itemDescriptionColumn.width).toEqual('20%');
        expect(annotationDescriptionColumn.width).toEqual('20%');
      });

      it('should have allowFiltering set to true for all columns', () => {
        createComponent();

        const gridOptions = component.gridOptions();
        const columns = gridOptions.columns;

        columns.forEach((column) => {
          if (column.columns) {
            column.columns.forEach((subColumn: any) => {
              expect(subColumn.allowFiltering).toBe(true);
            });
          } else {
            expect(column.allowFiltering).toBe(true);
          }
        });
      });
    });
  });

  describe('isDownloadDisabled', () => {
    beforeEach(() => {
      drawingsApi.allActiveDrawings = signal([{ id: 'drawing-id', name: 'drawing-name' } as Drawing]);
      annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);
    });

    it('should be true when no data source available', () => {
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockReturnValue([]);

      expect(createComponent().isDownloadDisabled()).toBe(true);
    });

    it('should be false when data source is available', () => {
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            layerId: 'layer-id',
            itemDescription: 'item-description',
            annotationDescription: 'annotation-description',
            length: 5,
            count: 6,
            area: 7,
            groupType: AnnotationGroupType.lengthTakeoff,
            isLinked: true,
            drawingIds: ['drawing-id'],
            userName: 'user-name',
            workspaceNames: ['The Workspace'],
          } as Measurement,
        ])
      );

      expect(createComponent().isDownloadDisabled()).toBe(false);
    });
  });

  describe('download', () => {
    let mockGrid: Partial<dxDataGrid>;
    let saveAsSpy: jest.Mock;

    beforeEach(() => {
      jest.useFakeTimers();
      estimatesApi.selectedEstimate$ = of({
        name: 'Test Estimate',
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    function setupDownload(
      hasBandColumns = false,
      rows: any[][] = [
        ['Layer', 'Description', 'Count'],
        ['layer-name', 'annotation-description', 6],
      ]
    ) {
      mockGrid = {
        getVisibleColumns: jest
          .fn()
          .mockReturnValue(hasBandColumns ? [{ isBand: true }, { isBand: false }] : [{ isBand: false }]),
        columnOption: jest.fn(),
      } as Partial<dxDataGrid>;

      const comp = createComponent();
      comp.onMepGridInit({ component: mockGrid as dxDataGrid } as InitializedEvent);
      fixture.detectChanges();

      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockImplementation((options) => {
        const worksheet = (options as { worksheet: ReturnType<Workbook['addWorksheet']> }).worksheet;
        rows.forEach((row) => worksheet.addRow(row));
        return Promise.resolve(true);
      });

      const downloaded = new Promise<{ blob: Blob; fileName: string }>((resolve) => {
        saveAsSpy = jest.fn().mockImplementation((blob: Blob, fileName: string) => resolve({ blob, fileName }));
        comp.fileSaver.saveAs = saveAsSpy;
      });

      return { comp, downloaded };
    }

    it('should call exportDataGrid with the correct grid instance', async () => {
      const { comp, downloaded } = setupDownload();
      const exportSpy = comp.excelExporter.exportDataGrid as jest.Mock;

      comp.download();
      await downloaded;

      expect(exportSpy).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ component: mockGrid, selectedRowsOnly: false })
      );
    });

    it('should display a error toast if exportDataGrid throws an error', async () => {
      const { comp } = setupDownload();
      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockRejectedValue(new Error('Export failed'));

      await comp.download();

      expect(mepToastService.error).toHaveBeenCalledExactlyOnceWith(
        'sharedAnnotations.measurementSummary.toast.errorNotification'
      );
    });

    it('should save file with estimate name and current date', async () => {
      const { comp, downloaded } = setupDownload();
      comp.download();
      const { blob, fileName } = await downloaded;

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/octet-stream');
      expect(fileName).toMatch(/^Test Estimate_\d{8}\.xlsx$/);
      expect(mepToastService.success).toHaveBeenCalledExactlyOnceWith(
        'sharedAnnotations.measurementSummary.toast.completeMsg'
      );
    });

    it('should detect band columns to determine header row count', async () => {
      const { comp, downloaded } = setupDownload(true);
      comp.download();
      await downloaded;

      expect(mockGrid.getVisibleColumns as jest.Mock).toHaveBeenCalledWith(0);
    });

    it('should auto-fit column widths to a minimum of 8 characters even when content is shorter', async () => {
      const { comp, downloaded } = setupDownload();

      let capturedWorksheet: ReturnType<Workbook['addWorksheet']>;
      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockImplementation((options) => {
        const worksheet = (options as { worksheet: ReturnType<Workbook['addWorksheet']> }).worksheet;
        capturedWorksheet = worksheet;
        worksheet.addRow(['Hi']); // length 2: Math.max(2 + 2, 8) = 8
        return Promise.resolve(true);
      });

      comp.download();
      await downloaded;

      expect(capturedWorksheet.getColumn(1).width).toBe(8);
    });

    it('should convert numeric string cell values to numbers for correct Excel sorting', async () => {
      const { comp, downloaded } = setupDownload();

      let capturedWorksheet: ReturnType<Workbook['addWorksheet']>;
      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockImplementation((options) => {
        const worksheet = (options as { worksheet: ReturnType<Workbook['addWorksheet']> }).worksheet;
        capturedWorksheet = worksheet;
        worksheet.addRow(['42', '0']);
        return Promise.resolve(true);
      });

      comp.download();
      await downloaded;

      // numeric strings are converted to actual numbers so Excel can sort/filter them
      expect(capturedWorksheet.getRow(1).getCell(1).value).toBe(42);
      // '0' must NOT be skipped
      expect(capturedWorksheet.getRow(1).getCell(2).value).toBe(0);
    });

    it('should not convert numeric string cell values to numbers when the string contains letters', async () => {
      const { comp, downloaded } = setupDownload();

      let capturedWorksheet: ReturnType<Workbook['addWorksheet']>;
      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockImplementation((options) => {
        const worksheet = (options as { worksheet: ReturnType<Workbook['addWorksheet']> }).worksheet;
        capturedWorksheet = worksheet;
        worksheet.addRow(['1/2" EMT ON STL 2 #10']);
        return Promise.resolve(true);
      });

      comp.download();
      await downloaded;

      expect(capturedWorksheet.getRow(1).getCell(1).value).toBe('1/2" EMT ON STL 2 #10');
    });

    it('should retain numbers as numbers', async () => {
      const { comp, downloaded } = setupDownload();

      let capturedWorksheet: ReturnType<Workbook['addWorksheet']>;
      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockImplementation((options) => {
        const worksheet = (options as { worksheet: ReturnType<Workbook['addWorksheet']> }).worksheet;
        capturedWorksheet = worksheet;
        worksheet.addRow([6]);
        return Promise.resolve(true);
      });

      comp.download();
      await downloaded;

      expect(capturedWorksheet.getRow(1).getCell(1).value).toBe(6);
    });

    it('should keep empty and whitespace-only strings as empty strings', async () => {
      const { comp, downloaded } = setupDownload();

      let capturedWorksheet: ReturnType<Workbook['addWorksheet']>;
      jest.spyOn(comp.excelExporter, 'exportDataGrid').mockImplementation((options) => {
        const worksheet = (options as { worksheet: ReturnType<Workbook['addWorksheet']> }).worksheet;
        capturedWorksheet = worksheet;
        worksheet.addRow(['', '   ']);
        return Promise.resolve(true);
      });

      comp.download();
      await downloaded;

      expect(capturedWorksheet.getRow(1).getCell(1).value).toBe('');
      expect(capturedWorksheet.getRow(1).getCell(2).value).toBe('');
    });
  });

  describe('close', () => {
    it('should call setIsSummaryOpen with false ( close panel )', () => {
      createComponent();

      component.close();

      expect(measurementsFacade.setIsSummaryOpen).toHaveBeenCalledExactlyOnceWith(false);
    });
  });

  describe('showOnlyFromCurrentDrawing', () => {
    it('should have default value as false when nothing found in user settings', () => {
      createComponent();

      expect(component.showOnlyFromCurrentDrawing()).toBe(false);
    });

    [true, false].forEach((showOnlyFromCurrentDrawing) => {
      it('should take the value from user settings', () => {
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === measurementSummary_showOnlyFromCurrentDrawing_settingsKey) {
            return signal(showOnlyFromCurrentDrawing);
          }
          return signal(defaultValue);
        });

        createComponent();

        expect(component.showOnlyFromCurrentDrawing()).toBe(showOnlyFromCurrentDrawing);
      });
    });
  });

  describe('setShowOnlyFromCurrentDrawing', () => {
    [true, false].forEach((showOnlyFromCurrentDrawing) => {
      it(`should set showOnlyFromCurrentDrawing to ${showOnlyFromCurrentDrawing}`, () => {
        createComponent().setShowOnlyFromCurrentDrawing(showOnlyFromCurrentDrawing);

        expect(component.showOnlyFromCurrentDrawing()).toEqual(showOnlyFromCurrentDrawing);
      });
    });
  });

  describe('onContextMenuPreparing()', () => {
    it('should not add the context menu items if the event is not a row', () => {
      createComponent();

      const event: ContextMenuPreparingEvent = {
        row: { rowType: 'something' },
        items: undefined,
      } as ContextMenuPreparingEvent;
      component.onContextMenuPreparing(event);

      expect(event.items).toBeUndefined();
    });

    it('should add the context menu items if context menu is displayed for a row', () => {
      createComponent();

      const event: ContextMenuPreparingEvent = {
        row: { rowType: 'data' },
        items: undefined,
      } as ContextMenuPreparingEvent;
      component.onContextMenuPreparing(event);

      expect(event.items).toEqual([
        {
          html: "<div style='padding: 8px 15px;min-width: 150px;'>measurements.contextMenu.findOnDrawing</div>",
          onItemClick: expect.any(Function),
        },
      ]);
    });

    it(`should select annotations on canvas when the 'Find on Canvas' context menu item is clicked`, () => {
      createComponent();

      const event: ContextMenuPreparingEvent = {
        row: { rowType: 'data', data: { id: 'id', drawingId: 'drawing-id' } },
        items: undefined,
      } as ContextMenuPreparingEvent;
      component.onContextMenuPreparing(event);

      const item = event.items[0];
      item.onItemClick();

      expect(sharedGraphicalTakeoffApi.selectAnnotationsByMeasurementIdsOnDrawing).toHaveBeenCalledExactlyOnceWith(
        ['id'],
        'drawing-id'
      );
    });
  });
  describe('drawingNamesByIds tests in proper injection context', () => {
    beforeEach(() => {
      // Setup test data
      const testDrawings = [
        { id: 'draw1', name: 'Floor Plan', numberText: 'A-101' } as Drawing,
        { id: 'draw2', name: 'Elevation', numberText: null } as Drawing,
        { id: 'draw3', name: 'Section', numberText: '' } as Drawing,
      ];

      // Create component with mock data
      drawingsApi.allActiveDrawings = signal(testDrawings);
      annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);
    });

    it('should map drawing id to "numberText - name" if numberText exists', async () => {
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'm1',
            drawingIds: ['draw1'],
            groupType: AnnotationGroupType.lengthTakeoff,
            workspaceNames: ['The Workspace'],
          } as Measurement,
        ])
      );
      const comp = createComponent();
      const data = comp.gridOptions().dataSource as any;
      const rows = await data.load();
      expect(rows[0].drawingName).toBe('A-101 - Floor Plan');
    });

    it('should map drawing id to name if numberText does not exist', async () => {
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'm1',
            drawingIds: ['draw2'],
            groupType: AnnotationGroupType.lengthTakeoff,
            workspaceNames: ['The Workspace'],
          } as Measurement,
        ])
      );
      const comp = createComponent();
      const data = comp.gridOptions().dataSource as any;
      const rows = await data.load();
      expect(rows[0].drawingName).toBe('Elevation');
    });
  });
  describe('drawingNamesByIds computed property', () => {
    it('should correctly format multiple drawings with various numberText values', async () => {
      // Setup test data with various numberText formats
      const testDrawings = [
        { id: 'draw1', name: 'Floor Plan', numberText: 'A-101' } as Drawing,
        { id: 'draw2', name: 'Elevation', numberText: 'A-201' } as Drawing,
        { id: 'draw3', name: 'Section', numberText: null } as Drawing,
        { id: 'draw4', name: 'Detail', numberText: '' } as Drawing,
        { id: 'draw5', name: 'MEP Plan', numberText: 'M-101' } as Drawing,
      ];

      drawingsApi.allActiveDrawings = signal(testDrawings);
      annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-id',
        name: 'Estimate',
        isDeleted: false,
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'm1',
            groupType: AnnotationGroupType.lengthTakeoff,
            drawingIds: ['draw1'],
            workspaceNames: ['The Workspace'],
          } as Measurement,
          {
            id: 'm2',
            groupType: AnnotationGroupType.lengthTakeoff,
            drawingIds: ['draw2'],
            workspaceNames: ['The Workspace'],
          } as Measurement,
          {
            id: 'm3',
            groupType: AnnotationGroupType.lengthTakeoff,
            drawingIds: ['draw3'],
            workspaceNames: ['The Workspace'],
          } as Measurement,
          {
            id: 'm4',
            groupType: AnnotationGroupType.lengthTakeoff,
            drawingIds: ['draw4'],
            workspaceNames: ['The Workspace'],
          } as Measurement,
          {
            id: 'm5',
            groupType: AnnotationGroupType.lengthTakeoff,
            drawingIds: ['draw5'],
            workspaceNames: ['The Workspace'],
          } as Measurement,
        ])
      );

      createComponent();
      const data = await loadGridDataSource();

      expect(data[0].drawingName).toBe('A-101 - Floor Plan');
      expect(data[1].drawingName).toBe('A-201 - Elevation');
      expect(data[2].drawingName).toBe('Section');
      expect(data[3].drawingName).toBe('Detail');
      expect(data[4].drawingName).toBe('M-101 - MEP Plan');
    });

    it('should properly format drawing names when used in dataSource computation', async () => {
      // Setup test data
      const testDrawings = [
        { id: 'draw1', name: 'First Drawing', numberText: 'A-101' } as Drawing,
        { id: 'draw2', name: 'Second Drawing', numberText: '' } as Drawing,
      ];

      drawingsApi.allActiveDrawings = signal(testDrawings);
      annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-id',
        name: 'Estimate',
        isDeleted: false,
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'measurement1',
            layerId: 'layer-id',
            itemDescription: 'Item 1',
            annotationDescription: 'Annotation 1',
            length: 10,
            count: 1,
            area: 100,
            groupType: AnnotationGroupType.lengthTakeoff,
            isLinked: true,
            drawingIds: ['draw1'],
            userName: 'user1',
            workspaceNames: ['The Workspace'],
          } as Measurement,
          {
            id: 'measurement2',
            layerId: 'layer-id',
            itemDescription: 'Item 2',
            annotationDescription: 'Annotation 2',
            length: 20,
            count: 2,
            area: 200,
            groupType: AnnotationGroupType.lengthTakeoff,
            isLinked: true,
            drawingIds: ['draw2'],
            userName: 'user2',
            workspaceNames: ['The Workspace'],
          } as Measurement,
        ])
      );

      createComponent();
      const data = await loadGridDataSource();

      expect(data[0].drawingName).toBe('A-101 - First Drawing');
      expect(data[1].drawingName).toBe('Second Drawing');
    });

    it('should properly integrate with the component dataSource', async () => {
      // Test data
      const testDrawings = [{ id: 'drawing1', name: 'Test Plan', numberText: 'X-999' } as Drawing];

      drawingsApi.allActiveDrawings = signal(testDrawings);
      annotationLayersApi.layers$ = of([{ id: 'layer1', nodeName: 'Layer 1' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-id',
        name: 'Estimate',
        isDeleted: false,
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);
      measurementsFacade.measurementIdToSelect$ = of(null);

      const testMeasurement = {
        id: 'test-id',
        layerId: 'layer1',
        itemDescription: 'Test Item',
        annotationDescription: 'Test Annotation',
        length: 10,
        count: 1,
        area: 100,
        groupType: AnnotationGroupType.lengthTakeoff,
        isLinked: true,
        drawingIds: ['drawing1'],
        userName: 'test-user',
        workspaceNames: ['The Workspace'],
      } as Measurement;

      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(signal([testMeasurement]));

      const comp = createComponent();
      const map = comp['drawingNamesByIds']();
      expect(map.get('drawing1')).toBe('X-999 - Test Plan');

      const sortingMethod = comp['stringCompareNumeric'];
      expect(sortingMethod('A-101 - Drawing', 'B-202 - Plan')).toBeLessThan(0);

      const data = await loadGridDataSource();
      expect(data[0].drawingName).toBe('X-999 - Test Plan');
    });
  });

  describe('onColumnPickerHidden', () => {
    it('should set column picker visibility to false', () => {
      createComponent().onColumnPickerHidden();

      expect(component.isColumnPickerVisible()).toBe(false);
    });
  });

  describe('column pickerItems', () => {
    beforeEach(() => {
      estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'test-measurement-id',
            layerId: 'layer-id',
            itemDescription: 'item-description',
            annotationDescription: 'annotation-description',
            length: 5,
            count: 6,
            area: 7,
            groupType: AnnotationGroupType.lengthTakeoff,
            isLinked: true,
            drawingIds: ['drawing-id'],
            userName: 'user-name',
          } as Measurement,
        ])
      );
    });

    it('should not re-setup column picker if column picker is not visible', () => {
      const visibleColumns = [
        {
          dataField: 'quantity',
          caption: 'Quantity',
          name: 'quantity',
          isBand: true,
          columns: [
            { datafield: 'length', name: 'length' },
            { dataField: 'area', name: 'area' },
            { dataField: 'count', name: 'count' },
          ],
        },
        { dataField: 'length', name: 'length' },
        { dataField: 'count', name: 'count' },
      ];
      const dxGridInstance = {
        columnOption: jest.fn().mockName('columnOption') as any,
        refresh: jest.fn().mockName('refresh') as any,
        selectRows: jest.fn().mockName('selectRows') as any,
        navigateToRow: jest.fn().mockName('navigateToRow') as any,
        getVisibleColumns: jest
          .fn()
          .mockName('getVisibleColumns')
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce([]) as any,
      } as dxDataGrid;

      const component = createComponent();
      jest.spyOn(component.columnPickerMaxHeight, 'set').mockImplementation();

      component.onMepGridInit({ component: dxGridInstance });
      fixture.detectChanges();

      component.setupGridColumnPickerItems();
      component.setupGridColumnPickerItems();

      expect(component.columnPickerMaxHeight.set).toHaveBeenCalledOnce();
    });

    it('should setup column picker items', () => {
      const visibleColumns = [
        {
          dataField: 'quantity',
          caption: 'Quantity',
          name: 'quantity',
          isBand: true,
          columns: [
            { datafield: 'length', name: 'length' },
            { dataField: 'area', name: 'area' },
            { dataField: 'count', name: 'count' },
          ],
        },
        { dataField: 'length', name: 'length' },
        { dataField: 'count', name: 'count' },
      ];
      const dxGridInstance = {
        columnOption: jest.fn().mockName('columnOption') as any,
        refresh: jest.fn().mockName('refresh') as any,
        selectRows: jest.fn().mockName('selectRows') as any,
        navigateToRow: jest.fn().mockName('navigateToRow') as any,
        getVisibleColumns: jest
          .fn()
          .mockName('getVisibleColumns')
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce([]) as any,
      } as dxDataGrid;

      createComponent().onMepGridInit({ component: dxGridInstance });
      fixture.detectChanges();

      component.setupGridColumnPickerItems();

      const columnPickerItems = component.columnPickerItems;
      expect(columnPickerItems).toBeDefined();
      expect(columnPickerItems.length).toBeGreaterThan(0);
    });

    it('should setup column picker height based on the elementRef height', () => {
      const visibleColumns = [
        {
          dataField: 'quantity',
          caption: 'Quantity',
          name: 'quantity',
          isBand: true,
          columns: [
            { datafield: 'length', name: 'length' },
            { dataField: 'area', name: 'area' },
            { dataField: 'count', name: 'count' },
          ],
        },
        { dataField: 'length', name: 'length' },
        { dataField: 'count', name: 'count' },
      ];
      const dxGridInstance = {
        columnOption: jest.fn().mockName('columnOption') as any,
        refresh: jest.fn().mockName('refresh') as any,
        selectRows: jest.fn().mockName('selectRows') as any,
        navigateToRow: jest.fn().mockName('navigateToRow') as any,
        getVisibleColumns: jest
          .fn()
          .mockName('getVisibleColumns')
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce([]) as any,
      } as dxDataGrid;

      const component = createComponent();

      const elementRef = {
        nativeElement: { clientHeight: 400 },
      } as ElementRef<HTMLElement>;
      Object.assign(component, { elementRef });

      component.onMepGridInit({ component: dxGridInstance });
      fixture.detectChanges();

      component.setupGridColumnPickerItems();
      expect(component.columnPickerMaxHeight()).toBe('300px');
    });

    it('should setup visibility of columns and its children based on user settings', () => {
      const visibleColumns = [
        {
          dataField: 'quantity',
          caption: 'Quantity',
          name: 'quantity',
          isBand: true,
          columns: [
            { datafield: 'length', name: 'length' },
            { dataField: 'area', name: 'area' },
            { dataField: 'count', name: 'count' },
          ],
        },
        { dataField: 'layerId', name: 'layerId' },
        { dataField: 'type', name: 'type' },
      ];
      jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
        if (key === measurementSummary_hiddenColumns_settingsKey) {
          return signal(['quantity']);
        }
        return signal(defaultValue);
      });
      const dxGridInstance = {
        columnOption: jest.fn().mockName('columnOption') as any,
        refresh: jest.fn().mockName('refresh') as any,
        selectRows: jest.fn().mockName('selectRows') as any,
        navigateToRow: jest.fn().mockName('navigateToRow') as any,
        getVisibleColumns: jest
          .fn()
          .mockName('getVisibleColumns')
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce(visibleColumns)
          .mockReturnValueOnce([]) as any,
      } as dxDataGrid;

      createComponent().onMepGridInit({ component: dxGridInstance });
      fixture.detectChanges();

      component.setupGridColumnPickerItems();

      const columnPickerItems = component.columnPickerItems;

      const quantityColumn = columnPickerItems.find((item) => item.key === 'quantity');
      const lengthColumn = quantityColumn.children.find((item) => item.key === 'length');
      const area = quantityColumn.children.find((item) => item.key === 'area');
      const count = quantityColumn.children.find((item) => item.key === 'count');

      const layerIdColumn = columnPickerItems.find((item) => item.key === 'layerId');
      const typeColumn = columnPickerItems.find((item) => item.key === 'type');

      expect(columnPickerItems).toBeDefined();

      expect(quantityColumn.isSelected).toBe(false);
      expect(lengthColumn.isSelected).toBe(false);
      expect(area.isSelected).toBe(false);
      expect(count.isSelected).toBe(false);

      expect(layerIdColumn.isSelected).toBe(true);
      expect(typeColumn.isSelected).toBe(true);
    });

    it('should update column picker items when columns change', () => {
      jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
        if (key === measurementSummary_hiddenColumns_settingsKey) {
          return signal([]);
        }
        return signal(defaultValue);
      });
      const dxGridInstance = {
        beginUpdate: jest.fn().mockName('beginUpdate') as any,
        endUpdate: jest.fn().mockName('endUpdate') as any,
        refresh: jest.fn().mockName('refresh') as any,
        selectRows: jest.fn().mockName('selectRows') as any,
        navigateToRow: jest.fn().mockName('navigateToRow') as any,
        columnOption: jest.fn().mockName('columnOption') as any,
      } as dxDataGrid;

      createComponent().onMepGridInit({ component: dxGridInstance });
      fixture.detectChanges();

      (dxGridInstance.columnOption as jest.Mock).mockClear();

      component.onColumnPickerSelectionChanged({
        selection: [
          { key: 'layerId', isSelected: true },
          { key: 'type', isSelected: true },
        ] as any,
      });

      // Assert
      expect(dxGridInstance.beginUpdate).toHaveBeenCalledTimes(1);
      expect((dxGridInstance.columnOption as jest.Mock).mock.calls[0]).toEqual(['layerId', 'visible', true]);
      expect((dxGridInstance.columnOption as jest.Mock).mock.calls[1]).toEqual(['type', 'visible', true]);
      expect(dxGridInstance.endUpdate).toHaveBeenCalledTimes(1);
    });

    it('should update hidden columns saved in user settings', () => {
      const dxGridInstance = {
        beginUpdate: jest.fn().mockName('beginUpdate') as any,
        endUpdate: jest.fn().mockName('endUpdate') as any,
        refresh: jest.fn().mockName('refresh') as any,
        selectRows: jest.fn().mockName('selectRows') as any,
        navigateToRow: jest.fn().mockName('navigateToRow') as any,
        columnOption: jest.fn().mockName('columnOption') as any,
      } as dxDataGrid;

      createComponent().onMepGridInit({ component: dxGridInstance });
      fixture.detectChanges();

      component.onColumnPickerSelectionChanged({
        selection: [{ key: 'type', isSelected: false }] as ColumnPickerItem[],
      });
      expect(component.hiddenColumns()).toEqual(['type']);

      component.onColumnPickerSelectionChanged({
        selection: [
          { key: 'quantity', isSelected: false },
          { key: 'count', isSelected: false },
          { key: 'length', isSelected: false },
          { key: 'area', isSelected: false },
        ] as ColumnPickerItem[],
      });
      expect(component.hiddenColumns()).toEqual(['type', 'quantity', 'count', 'length', 'area']);

      component.onColumnPickerSelectionChanged({
        selection: [{ key: 'type', isSelected: true }] as ColumnPickerItem[],
      });
      expect(component.hiddenColumns()).toEqual(['quantity', 'count', 'length', 'area']);
    });
  });

  function getGridDataSource() {
    return component.gridOptions().dataSource as CustomStore<MeasurementRowData, string>;
  }

  async function loadGridDataSource() {
    const dataSource = getGridDataSource();
    const result = await dataSource.load();
    return result as MeasurementRowData[];
  }
});
