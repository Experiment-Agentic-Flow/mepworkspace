import { CommonModule } from '@angular/common';
import { Component, computed, linkedSignal, signal, ViewChild } from '@angular/core';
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
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import {
  createColumnOptions,
  createGridOptions,
  MEPGridComponent,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxPopupModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { ContextMenuPreparingEvent, FilterRow } from 'devextreme/ui/data_grid';
import { ColumnPickerItem } from 'libs/shared/user-interface/mep-grid/src/lib/components/column-picker/column-picker-item.model';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

export const measurementSummary_showOnlyFromCurrentDrawing_settingsKey =
  'measurementSummary_showOnlyFromCurrentDrawing';

export type MeasurementRowData = {
  id: string;
  layerId: string;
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
  imports: [
    CommonModule,
    TranslocoDirective,
    SharedUserInterfaceMepGridModule,
    MeasurementsDataAccessModule,
    DxToolbarModule,
    DxTooltipModule,
    DxPopupModule,
  ],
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

  private filterRowOptions: FilterRow = null;
  columnPickerItems: ColumnPickerItem[];
  private readonly columnPickerPaddingHeightOffset = 64;
  columnPickerMaxHeight = signal(null);

  constructor(
    private annotationLayersApi: AnnotationLayersApi,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private measurementsFacade: MeasurementsFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService,
    private userSettingsApi: UserSettingsApi
  ) {
    this.measurementsFacade.measurementIdToSelect$.pipe(takeUntilDestroyed()).subscribe((id) => {
      if (id) {
        this.mepGrid?.dxGrid?.instance?.selectRows([id], false);
        this.mepGrid?.dxGrid?.instance?.navigateToRow(id);
      }
    });
  }

  private readonly anyLinked = computed(() =>
    this.measurementsFacade.selectedEstimateMeasurements().some((m) => m.isLinked)
  );

  private readonly drawings = this.drawingsApi.allActiveDrawings;
  private readonly drawingNamesByIds = computed(() =>
    this.drawings().reduce((map, drawing) => {
      if (drawing.numberText) {
        map.set(drawing.id, `${drawing.numberText} - ${drawing.name}`);
      } else {
        map.set(drawing.id, drawing.name);
      }
      return map;
    }, new Map<string, string>())
  );

  private readonly layers = toSignal(this.annotationLayersApi.layers$);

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

  private readonly dataSource = computed(() => {
    const drawingNamesByIds = this.drawingNamesByIds();

    const translationByGroupType = this.getTranslationByGroupType();

    const yes = this.translate('yes');
    const no = this.translate('no');

    const showOnlyFromCurrentDrawing = this.showOnlyFromCurrentDrawing();
    const currentDrawingId = this.drawingsApi.selectedDrawing().id;

    const measurements = this.measurementsFacade
      .selectedEstimateMeasurements()
      .filter((measurement) => {
        if (showOnlyFromCurrentDrawing && measurement.drawingIds[0] !== currentDrawingId) {
          // filter out measurements from other drawings
          return false;
        }
        if (!measurement.drawingIds.every((drawingId) => drawingNamesByIds.has(drawingId))) {
          // filter out deleted drawings
          return false;
        }
        return true;
      })
      .map((measurement) => {
        const rowData: MeasurementRowData = {
          id: measurement.id,
          layerId: measurement.layerId,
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

    return new CustomStore<MeasurementRowData, MeasurementRowData['id']>({
      key: 'id',
      load: () => measurements,
      update: async (measurementId, values) => {
        await this.measurementsFacade.patchMeasurementById(measurementId, values);
      },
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
    const anyLinked = this.anyLinked();
    const layers = this.layers();
    const yes = this.translate('yes');
    const no = this.translate('no');
    const translationByGroupType = this.getTranslationByGroupType();

    return [
      createColumnOptions({
        dataField: 'layerId',
        caption: this.translate('layer'),
        lookup: {
          dataSource: this.layers,
          valueExpr: 'id',
          displayExpr: 'nodeName',
        },
        allowSorting: true,
        calculateSortValue: (rowData: MeasurementRowData) => {
          return layers.find((layer) => layer.id === rowData.layerId)?.nodeName;
        },
        sortOrder: 'asc',
        sortIndex: 1,
        allowEditing: true,
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'itemDescription',
        caption: this.translate('itemDescription'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 2,
        visible: anyLinked,
        width: '20%',
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'annotationDescription',
        caption: this.translate('annotationDescription'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 3,
        allowEditing: true,
        width: '20%',
        allowFiltering: true,
      }),
      createColumnOptions({
        alignment: 'center',
        caption: this.translate('quantity'),
        name: 'quantity',
        columns: [
          createColumnOptions({
            alignment: 'right',
            dataField: 'count',
            caption: this.translate('count'),
            allowSorting: true,
            calculateDisplayValue: (rowData) => rowData.count || '',
            allowFiltering: true,
          }),
          createColumnOptions({
            alignment: 'right',
            dataField: 'length',
            caption: this.translate('length'),
            allowSorting: true,
            calculateSortValue: (rowData) => rowData.length,
            calculateDisplayValue: (rowData) => this.formatNumber(rowData.length),
            allowFiltering: true,
          }),
          createColumnOptions({
            alignment: 'right',
            dataField: 'area',
            caption: this.translate('area'),
            allowSorting: true,
            calculateSortValue: (rowData) => rowData.area,
            calculateDisplayValue: (rowData) => this.formatNumber(rowData.area),
            allowFiltering: true,
          }),
        ],
      }),
      createColumnOptions({
        dataField: 'type',
        caption: this.translate('type'),
        allowSorting: true,
        allowFiltering: true,
        lookup: {
          dataSource: [...new Set(translationByGroupType.values()).values()],
        },
      }),
      createColumnOptions({
        dataField: 'uom',
        caption: this.translate('uom'),
        allowSorting: true,
        allowFiltering: true,
        lookup: {
          dataSource: [...new Set(this.uomByGroupType().values()).values()],
        },
      }),
      createColumnOptions({
        dataField: 'isLinked',
        caption: this.translate('linked'),
        allowSorting: true,
        visible: anyLinked,
        allowFiltering: true,
        lookup: {
          dataSource: [yes, no],
        },
      }),
      createColumnOptions({
        dataField: 'drawingName',
        caption: this.translate('drawing'),
        allowSorting: true,
        sortOrder: 'asc',
        sortIndex: 4,
        sortingMethod: this.stringCompareNumeric,
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'userName',
        caption: this.translate('user'),
        allowSorting: true,
        allowFiltering: true,
      }),
    ];
  });

  readonly gridOptions = computed(() => {
    let gridOptions = createGridOptions({
      columns: this.columns(),
    });

    gridOptions.selection.mode = 'single';
    gridOptions.editing.mode = 'cell';
    gridOptions.sorting.mode = 'multiple';
    gridOptions.scrolling.mode = 'virtual';
    gridOptions.filterRow.visible = true;
    gridOptions.filterRow.showOperationChooser = true;
    // keep grid translations for filtering
    gridOptions.filterRow = { ...(this.filterRowOptions || {}), ...gridOptions.filterRow };
    this.filterRowOptions = gridOptions.filterRow;

    gridOptions.rowDragging = {
      allowReordering: false,
      allowDropInsideItem: false,
      showDragIcons: false,
    };
    gridOptions.noDataText = this.translate('noDataWithFilters');

    // gridOptions.stateStoring.enabled = true; // to be able to preview changes to default column options (sorting, order, size, etc.) you can uncomment this to disable stateStoring when developing locally
    gridOptions.stateStoring.storageKey = 'mep-measurement-summary_grid';

    gridOptions.dataSource = this.dataSource();

    const anyLinked = this.anyLinked();
    // to update grid configuration into local storage
    this.mepGrid?.dxGrid?.instance?.columnOption('itemDescription', 'visible', anyLinked);
    this.mepGrid?.dxGrid?.instance?.columnOption('isLinked', 'visible', anyLinked);

    return gridOptions;
  });

  readonly isDownloadDisabled = computed(() => !this.measurementsFacade.selectedEstimateMeasurements().length);

  readonly showOnlyFromCurrentDrawing = linkedSignal<boolean>(() => {
    const userSettings = this.userSettingsApi.userSettings();
    return userSettings?.[measurementSummary_showOnlyFromCurrentDrawing_settingsKey] ?? false;
  });

  download() {
    this.measurementsFacade.downloadSummary();
  }

  close() {
    this.measurementsFacade.setIsSummaryOpen(false);
  }

  setShowOnlyFromCurrentDrawing(showOnlyFromCurrentDrawing: boolean) {
    this.showOnlyFromCurrentDrawing.set(showOnlyFromCurrentDrawing);

    this.userSettingsApi.updateUserSettings(
      measurementSummary_showOnlyFromCurrentDrawing_settingsKey,
      showOnlyFromCurrentDrawing
    );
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

  private getTranslationByGroupType() {
    return new Map<AnnotationGroupType, string>([
      [AnnotationGroupType.manualCountTakeoff, this.translate('count')],
      [AnnotationGroupType.autoCountTakeoff, this.translate('count')],
      [AnnotationGroupType.lengthTakeoff, this.translate('length')],
      [AnnotationGroupType.areaTakeoff, this.translate('area')],
    ]);
  }

  private translate(key: string) {
    return this.translocoService.translate(`${featureScopeName}.summary.${key}`);
  }

  readonly isColumnPickerVisible = signal(false);

  public setupGridColumnPickerItems() {
    this.columnPickerMaxHeight.set(
      `${this.mepGrid.dxGridElementRef.nativeElement.offsetHeight - this.columnPickerPaddingHeightOffset}px`
    );
    this.isColumnPickerVisible.set(!this.isColumnPickerVisible());
    this.columnPickerItems = [];
    let visibleColumns = this.mepGrid.dxGrid.instance.getVisibleColumns();
    let i = 0;
    let isVisibleLevelColumnsBand = false;
    //add bands columns from all levels to visible columns
    do {
      const visibleLevelColumnsBand = this.mepGrid.dxGrid.instance
        .getVisibleColumns(i)
        .filter((column) => column.isBand);
      if (visibleLevelColumnsBand.length > 0) {
        isVisibleLevelColumnsBand = true;
        visibleColumns = [...visibleColumns, ...visibleLevelColumnsBand];
      } else {
        isVisibleLevelColumnsBand = false;
      }
      i++;
    } while (isVisibleLevelColumnsBand);

    this.setupColumnPickerItems(this.columnPickerItems, this.mepGrid.gridOptions.columns, visibleColumns);
    this.columnPickerItems = this.columnPickerItems.sort((a, b) => a.text.localeCompare(b.text));

    this.columnPickerItems.forEach((item) => {
      if (item.children && item.children.length > 0) {
        item.children = item.children.sort((a, b) => a.text.localeCompare(b.text));
      }
    });
  }

  private setupColumnPickerItems(columnPickerItems, columns, visibleColumns) {
    columns
      .filter((column) => column.showInColumnChooser && column.visible)
      .forEach((column) => {
        const childColumnPickerItems = column.columns
          ? column.columns.map((childColumn) => this.createColumnPickerItem(childColumn, column, visibleColumns))
          : [];

        const columnItem = this.createColumnPickerItem(column, null, visibleColumns);
        columnItem.children = childColumnPickerItems;

        columnPickerItems.push(columnItem);
      });
  }

  private createColumnPickerItem(column, parentColumn, visibleColumns) {
    const isParent = !!column.columns;
    const isVisibleColumn = (item) => visibleColumns.find((visibleColumn) => visibleColumn.name === item.name);
    const notAllChildrenSelected = isParent && column.columns.some((child) => !isVisibleColumn(child));

    return {
      key: column.name,
      text: column.caption,
      parentKey: parentColumn ? parentColumn.name : undefined,
      expanded: !!parentColumn,
      isSelected: !!isVisibleColumn(column),
      children: parentColumn ? column.columns : [],
      isIndeterminate: notAllChildrenSelected && !!isVisibleColumn(column),
      disabled: !column.allowHiding,
    };
  }

  onColumnPickerSelectionChanged(e: { selection: ColumnPickerItem[] }) {
    this.mepGrid.dxGrid.instance.beginUpdate();
    e.selection.forEach((item) => {
      this.mepGrid.dxGrid.instance.columnOption(item.key, 'visible', item.isSelected);
    });
    this.mepGrid.dxGrid.instance.refresh();
    this.mepGrid.dxGrid.instance.endUpdate();
  }
}
