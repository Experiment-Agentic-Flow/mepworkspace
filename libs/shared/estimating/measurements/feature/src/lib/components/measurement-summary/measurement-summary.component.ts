import { CommonModule } from '@angular/common';
import { Component, computed, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  MeasurementsDataAccessModule,
  MeasurementsFacade,
} from '@hcworkspace/shared/estimating/measurements/data-access';
import {
  createColumnOptions,
  createGridOptions,
  MEPGridComponent,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

export type MeasurementRowData = {
  id: string;
  layerName: string;
  itemDescription: string;
  annotationDescription: string;
  length: number;
  count: number;
  area: number;
  type: string;
  uom: string;
  isLinked: string;
  drawingName: string;
  userName: string;
  drawingId: string;
};

@Component({
  selector: 'mep-measurement-summary',
  templateUrl: './measurement-summary.component.html',
  styleUrl: './measurement-summary.component.scss',
  standalone: true,
  imports: [CommonModule, TranslocoDirective, SharedUserInterfaceMepGridModule, MeasurementsDataAccessModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class MeasurementSummaryComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private annotationLayersApi: AnnotationLayersApi,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private measurementsFacade: MeasurementsFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService
  ) {
    this.measurementsFacade.measurementIdToSelect$.pipe(takeUntilDestroyed()).subscribe((id) => {
      if (id) {
        this.mepGrid?.dxGrid?.instance?.selectRows([id], false);
        this.mepGrid?.dxGrid?.instance?.navigateToRow(id);
      }
    });
  }

  private readonly drawings = toSignal(this.drawingsApi.allActiveDrawings$);
  private readonly drawingNamesByIds = computed(() =>
    this.drawings().reduce((map, drawing) => {
      map.set(drawing.id, drawing.name);
      return map;
    }, new Map<string, string>())
  );

  private readonly layers = toSignal(this.annotationLayersApi.layers$);
  private readonly layerNamesByIds = computed(() =>
    this.layers().reduce((map, layer) => {
      map.set(layer.id, layer.nodeName);
      return map;
    }, new Map<string, string>())
  );

  private selectedEstimate = toSignal(this.estimatesApi.selectedEstimate$);
  private isMetric = computed(() => this.selectedEstimate().measurementSystem === MeasurementSystem.MetricScale);
  private uomByGroupType = computed(() => {
    const count = this.translate('ea');
    const length = this.isMetric() ? this.translate('meter') : this.translate('feet');

    return new Map<AnnotationGroupType, string>([
      [AnnotationGroupType.manualCountTakeoff, count],
      [AnnotationGroupType.autoCountTakeoff, count],
      [AnnotationGroupType.lengthTakeoff, length],
      [AnnotationGroupType.areaTakeoff, length + '²'],
    ]);
  });

  readonly dataSource = computed<MeasurementRowData[]>(() => {
    const drawingNamesByIds = this.drawingNamesByIds();
    const layerNamesByIds = this.layerNamesByIds();

    const translationByGroupType = new Map<AnnotationGroupType, string>([
      [AnnotationGroupType.manualCountTakeoff, this.translate('count')],
      [AnnotationGroupType.autoCountTakeoff, this.translate('count')],
      [AnnotationGroupType.lengthTakeoff, this.translate('length')],
      [AnnotationGroupType.areaTakeoff, this.translate('area')],
    ]);

    const yes = this.translate('yes');
    const no = this.translate('no');

    return this.measurementsFacade.selectedEstimateMeasurements().map((measurement) => {
      const rowData: MeasurementRowData = {
        id: measurement.id,
        layerName: layerNamesByIds.get(measurement.layerId),
        itemDescription: measurement.itemDescription,
        annotationDescription: measurement.annotationDescription,
        length: measurement.length,
        count: measurement.count,
        area: measurement.area,
        type: translationByGroupType.get(measurement.groupType),
        uom: this.uomByGroupType().get(measurement.groupType),
        isLinked: measurement.isLinked ? yes : no,
        drawingName: drawingNamesByIds.get(measurement.drawingIds[0]),
        userName: measurement.userName,
        drawingId: measurement.drawingIds[0],
      };
      return rowData;
    });
  });

  private formatNumber(value: number) {
    return value
      ? value.toLocaleString(navigator.language, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
      : '';
  }

  private readonly stringCompareNumeric = (a: string, b: string) =>
    (a || '').localeCompare(b || '', undefined, {
      numeric: true,
      sensitivity: 'base',
    });

  private readonly columns = computed(() => {
    const yes = this.translate('yes');
    const areTakeoffs = this.dataSource().some((row) => row.isLinked === yes);

    return [
      createColumnOptions({
        dataField: 'layerName',
        caption: this.translate('layer'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 1,
      }),
      createColumnOptions({
        dataField: 'itemDescription',
        caption: this.translate('itemDescription'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 2,
        visible: areTakeoffs,
      }),
      createColumnOptions({
        dataField: 'annotationDescription',
        caption: this.translate('annotationDescription'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 3,
      }),
      createColumnOptions({
        alignment: 'center',
        caption: this.translate('quantity'),
        columns: [
          createColumnOptions({
            alignment: 'right',
            dataField: 'count',
            caption: this.translate('count'),
            allowSorting: true,
            calculateDisplayValue: (rowData) => rowData.count || '',
          }),
          createColumnOptions({
            alignment: 'right',
            dataField: 'length',
            caption: this.translate('length'),
            allowSorting: true,
            calculateSortValue: (rowData) => rowData.length,
            calculateDisplayValue: (rowData) => this.formatNumber(rowData.length),
          }),
          createColumnOptions({
            alignment: 'right',
            dataField: 'area',
            caption: this.translate('area'),
            allowSorting: true,
            calculateSortValue: (rowData) => rowData.area,
            calculateDisplayValue: (rowData) => this.formatNumber(rowData.area),
          }),
        ],
      }),
      createColumnOptions({
        dataField: 'type',
        caption: this.translate('type'),
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'uom',
        caption: this.translate('uom'),
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'isLinked',
        caption: this.translate('linked'),
        allowSorting: true,
        visible: areTakeoffs,
      }),
      createColumnOptions({
        dataField: 'drawingName',
        caption: this.translate('drawing'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 4,
        sortingMethod: this.stringCompareNumeric,
      }),
      createColumnOptions({
        dataField: 'userName',
        caption: this.translate('user'),
        allowSorting: true,
      }),
    ];
  });

  readonly gridOptions = computed(() => {
    const gridOptions = createGridOptions({
      columns: this.columns(),
    });

    gridOptions.keyExpr = 'id';

    gridOptions.selection.mode = 'single';

    gridOptions.editing.mode = 'cell';

    gridOptions.sorting.mode = 'multiple';

    gridOptions.scrolling.mode = 'virtual';

    gridOptions.rowDragging = {
      allowReordering: false,
      allowDropInsideItem: false,
      showDragIcons: false,
    };

    // gridOptions.stateStoring.enabled = true; // to be able to preview changes to default column options (sorting, order, size, etc.) you can uncomment this to disable stateStoring when developing locally
    gridOptions.stateStoring.storageKey = 'mep-measurement-summary_grid';

    gridOptions.dataSource = this.dataSource();

    const yes = this.translate('yes');
    const areTakeoffs = this.dataSource().some((row) => row.isLinked === yes);
    // to update grid configuration into local storage
    this.mepGrid?.dxGrid?.instance?.columnOption('itemDescription', 'visible', areTakeoffs);
    this.mepGrid?.dxGrid?.instance?.columnOption('isLinked', 'visible', areTakeoffs);

    return gridOptions;
  });

  readonly isDownloadDisabled = computed(() => !this.dataSource().length);

  download() {
    this.measurementsFacade.downloadSummary();
  }

  close() {
    this.measurementsFacade.setIsSummaryOpen(false);
  }

  onContextMenuPreparing(e: ContextMenuPreparingEvent) {
    if (e.row.rowType !== 'data') {
      return;
    }

    e.items = [
      {
        html: `<div style='padding: 8px 15px;min-width: 150px;'>${this.translocoService.translate(`${featureScopeName}.contextMenu.findOnDrawing`)}</div>`,
        onItemClick: () => {
          const selectedMeasurement: MeasurementRowData = e.row.data;

          if (selectedMeasurement) {
            this.sharedGraphicalTakeoffApi.selectAnnotationsByMeasurementIdsOnDrawing(
              [selectedMeasurement.id],
              selectedMeasurement.drawingId
            );
          }
        },
      },
    ];
  }

  private translate(key: string) {
    return this.translocoService.translate(`${featureScopeName}.summary.${key}`);
  }
}
