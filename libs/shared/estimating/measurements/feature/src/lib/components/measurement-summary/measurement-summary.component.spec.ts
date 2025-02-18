import { ComponentFixture, TestBed } from '@angular/core/testing';

import { signal } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationGroupType, Measurement } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  MeasurementsDataAccessModule,
  MeasurementsFacade,
} from '@hcworkspace/shared/estimating/measurements/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoTestingModule } from '@ngneat/transloco';
import { Column, ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { MeasurementRowData, MeasurementSummaryComponent } from './measurement-summary.component';

describe('MeasurementSummaryComponent', () => {
  let component: MeasurementSummaryComponent;
  let fixture: ComponentFixture<MeasurementSummaryComponent>;
  let annotationLayersApi: AnnotationLayersApi;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let measurementsFacade: MeasurementsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(() => {
    annotationLayersApi = MockService(AnnotationLayersApi, {
      layers$: EMPTY,
    });

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: EMPTY,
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
      ],
    })
      .overrideComponent(MeasurementSummaryComponent, { set: { imports: [] } })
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
      it('should contain the measurement data for the rows', () => {
        drawingsApi.allActiveDrawings$ = of([{ id: 'drawing-id', name: 'drawing-name' } as Drawing]);
        annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
        estimatesApi.selectedEstimate$ = of({ measurementSystem } as Estimate);
        jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
          signal([
            {
              id: 'id',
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

        expect(component.dataSource()).toEqual([
          {
            id: 'id',
            layerName: 'layer-name',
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
  });

  describe('gridOptions', () => {
    beforeEach(() => {
      drawingsApi.allActiveDrawings$ = of([{ id: 'drawing-id', name: 'drawing-name' } as Drawing]);
      annotationLayersApi.layers$ = of([{ id: 'layer-id', nodeName: 'layer-name' } as LayerNode]);
      estimatesApi.selectedEstimate$ = of({ measurementSystem: MeasurementSystem.MetricScale } as Estimate);
      jest.spyOn(measurementsFacade, 'selectedEstimateMeasurements').mockImplementation(
        signal([
          {
            id: 'id',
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
      expect(gridOptions.keyExpr).toEqual('id');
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
      expect(gridOptions.dataSource).toEqual([
        {
          id: 'id',
          layerName: 'layer-name',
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

    it('should have the sortIndex set correct', () => {
      createComponent();

      const gridOptions = component.gridOptions();
      const layerNameColumn = gridOptions.columns.find((column) => column.dataField === 'layerName');
      const itemDescriptionColumn = gridOptions.columns.find((column) => column.dataField === 'itemDescription');
      const annotationDescriptionColumn = gridOptions.columns.find(
        (column) => column.dataField === 'annotationDescription'
      );
      const drawingNameColumn = gridOptions.columns.find((column) => column.dataField === 'drawingName');

      expect(layerNameColumn.sortIndex).toEqual(1);
      expect(itemDescriptionColumn.sortIndex).toEqual(2);
      expect(annotationDescriptionColumn.sortIndex).toEqual(3);
      expect(drawingNameColumn.sortIndex).toEqual(4);
    });

    it('should have the sortIndex set correct', () => {
      createComponent();

      const gridOptions = component.gridOptions();
      const layerNameColumn = gridOptions.columns.find((column) => column.dataField === 'layerName');
      const itemDescriptionColumn = gridOptions.columns.find((column) => column.dataField === 'itemDescription');
      const annotationDescriptionColumn = gridOptions.columns.find(
        (column) => column.dataField === 'annotationDescription'
      );
      const drawingNameColumn = gridOptions.columns.find((column) => column.dataField === 'drawingName');

      expect(layerNameColumn.sortIndex).toEqual(1);
      expect(itemDescriptionColumn.sortIndex).toEqual(2);
      expect(annotationDescriptionColumn.sortIndex).toEqual(3);
      expect(drawingNameColumn.sortIndex).toEqual(4);
    });

    it('should have the calculateDisplayValue set by rule', () => {
      createComponent();

      const gridOptions = component.gridOptions();
      const quantityColumn = gridOptions.columns.find((column) => column.caption === 'measurements.summary.quantity');
      const countColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'count');
      const lengthColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'length');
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
      const quantityColumn = gridOptions.columns.find((column) => column.caption === 'measurements.summary.quantity');
      const lengthColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'length');
      const areaColumn = quantityColumn.columns.find((column) => (column as Column<any, any>).dataField === 'area');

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

    it(`should display 'Item Description' and 'Linked' columns if measurement summary data source contains takeoffs`, () => {
      createComponent();

      const gridOptions = component.gridOptions();
      const itemDescriptionColumn = gridOptions.columns.find(
        (column) => column.dataField === 'itemDescription'
      ) as Column<any, any>;
      const isLinkedColumn = gridOptions.columns.find((column) => column.dataField === 'isLinked') as Column<any, any>;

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
      const isLinkedColumn = gridOptions.columns.find((column) => column.dataField === 'isLinked') as Column<any, any>;

      expect(itemDescriptionColumn.visible).toEqual(false);
      expect(isLinkedColumn.visible).toEqual(false);
    });
  });

  describe('isDownloadDisabled', () => {
    beforeEach(() => {
      drawingsApi.allActiveDrawings$ = of([{ id: 'drawing-id', name: 'drawing-name' } as Drawing]);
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
});
