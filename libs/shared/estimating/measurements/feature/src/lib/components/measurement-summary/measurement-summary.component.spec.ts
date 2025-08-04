import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CUSTOM_ELEMENTS_SCHEMA, Signal, signal } from '@angular/core';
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
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import CustomStore from 'devextreme/data/custom_store';
import { Column, ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import {
  MeasurementRowData,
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

  beforeEach(() => {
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
      selectedEstimateMeasurements: signal(undefined),
      measurementIdToSelect$: EMPTY,
    });
    spyOnAllFunctions(measurementsFacade);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByMeasurementIdsOnDrawing: jest.fn().mockName('selectAnnotationsByMeasurementIdsOnDrawing'),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      userSettings: signal(undefined),
      updateUserSettings: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockDirective(TranslocoDirective),
        MockModule(SharedUserInterfaceMepGridModule),
        MockModule(MeasurementsDataAccessModule),
      ],
      providers: [
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MeasurementsFacade, useValue: measurementsFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: UserSettingsApi, useValue: userSettingsApi },
      ],
    })
      .overrideComponent(MeasurementSummaryComponent, { set: { imports: [], schemas: [CUSTOM_ELEMENTS_SCHEMA] } })
      .compileComponents();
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

    createComponent();

    component.mepGrid = {
      dxGrid: {
        instance: {
          selectRows: jest.fn().mockName('selectRows'),
          navigateToRow: jest.fn().mockName('navigateToRow'),
        },
      },
    } as any;

    measurementIdToSelectSubject.next(measurementId);

    expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalledExactlyOnceWith([measurementId], false);
    expect(component.mepGrid.dxGrid.instance.navigateToRow).toHaveBeenCalledExactlyOnceWith(measurementId);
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
      expect(gridOptions.stateStoring.storageKey).toEqual('mep-measurement-summary_grid');
      expect(gridOptions.filterRow.visible).toEqual(true);
      expect(gridOptions.filterRow.showOperationChooser).toEqual(true);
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
            } as Measurement,
          ])
        );
        jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(
          signal({
            [measurementSummary_showOnlyFromCurrentDrawing_settingsKey]: true,
          })
        );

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
          } as MeasurementRowData,
        ]);
      });

      it('should filter out measurements that are not found in the active drawings', async () => {
        drawingsApi.allActiveDrawings = signal([{ id: 'drawing-id-active', name: 'drawing-name' } as Drawing]);

        createComponent();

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
            } as Measurement,
          ])
        );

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
            } as Measurement,
            {
              id: 'measurement2',
              layerId: 'layer-id',
              groupType: AnnotationGroupType.areaTakeoff,
              drawingIds: ['draw2'],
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
          } as Measurement,
        ])
      );

      expect(createComponent().isDownloadDisabled()).toBe(false);
    });
  });

  describe('download', () => {
    it('should download the measurement summary', () => {
      createComponent().download();

      expect(measurementsFacade.downloadSummary).toHaveBeenCalled();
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
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal(undefined));

      createComponent();

      expect(component.showOnlyFromCurrentDrawing()).toBe(false);
    });

    [true, false].forEach((showOnlyFromCurrentDrawing) => {
      it('should take the value from user settings', () => {
        jest
          .spyOn(userSettingsApi, 'userSettings')
          .mockImplementation(
            signal({ [measurementSummary_showOnlyFromCurrentDrawing_settingsKey]: showOnlyFromCurrentDrawing })
          );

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
        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
          measurementSummary_showOnlyFromCurrentDrawing_settingsKey,
          showOnlyFromCurrentDrawing
        );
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

      jest
        .spyOn(measurementsFacade, 'selectedEstimateMeasurements')
        .mockImplementation(
          signal([
            { id: 'm1', groupType: AnnotationGroupType.lengthTakeoff, drawingIds: ['draw1'] } as Measurement,
            { id: 'm2', groupType: AnnotationGroupType.lengthTakeoff, drawingIds: ['draw2'] } as Measurement,
            { id: 'm3', groupType: AnnotationGroupType.lengthTakeoff, drawingIds: ['draw3'] } as Measurement,
            { id: 'm4', groupType: AnnotationGroupType.lengthTakeoff, drawingIds: ['draw4'] } as Measurement,
            { id: 'm5', groupType: AnnotationGroupType.lengthTakeoff, drawingIds: ['draw5'] } as Measurement,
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
      const comp = createComponent();
      const gridOptions = comp.gridOptions();
      const columns = gridOptions.columns;
      comp.mepGrid = {
        dxGrid: {
          instance: {
            refresh: jest.fn().mockName('refresh'),
            selectRows: jest.fn().mockName('selectRows'),
            navigateToRow: jest.fn().mockName('navigateToRow'),
            getVisibleColumns: jest
              .fn()
              .mockName('getVisibleColumns')
              .mockReturnValueOnce(visibleColumns)
              .mockReturnValueOnce(visibleColumns)
              .mockReturnValueOnce([]),
          },
        },
        gridOptions: {
          columns: columns,
        },
        dxGridElementRef: {
          nativeElement: {
            offsetHeight: 100,
          },
        },
      } as any;

      comp.setupGridColumnPickerItems();

      const columnPickerItems = comp.columnPickerItems;
      expect(columnPickerItems).toBeDefined();
      expect(columnPickerItems.length).toBeGreaterThan(0);
    });
    it('should update column picker items when columns change', () => {
      const comp = createComponent();
      comp.mepGrid = {
        dxGrid: {
          instance: {
            beginUpdate: jest.fn().mockName('beginUpdate'),
            endUpdate: jest.fn().mockName('endUpdate'),
            refresh: jest.fn().mockName('refresh'),
            selectRows: jest.fn().mockName('selectRows'),
            navigateToRow: jest.fn().mockName('navigateToRow'),
            columnOption: jest.fn().mockName('columnOption'),
          },
        },
      } as any;

      comp.onColumnPickerSelectionChanged({
        selection: [
          { key: 'columnA', isSelected: true },
          { key: 'columnB', isSelected: true },
        ] as any,
      });

      // Assert
      expect(comp.mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
      expect((comp.mepGrid.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][0]).toEqual('columnA');
      expect((comp.mepGrid.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][1]).toEqual('visible');
      expect((comp.mepGrid.dxGrid.instance.columnOption as jest.Mock).mock.calls[0][2]).toEqual(true);
      expect((comp.mepGrid.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][0]).toEqual('columnB');
      expect((comp.mepGrid.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][1]).toEqual('visible');
      expect((comp.mepGrid.dxGrid.instance.columnOption as jest.Mock).mock.calls[1][2]).toEqual(true);
      expect(comp.mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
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
