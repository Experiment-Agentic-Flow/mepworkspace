import { CommonModule } from '@angular/common';
import { Component, computed, effect, ElementRef, signal } from '@angular/core';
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
  ColumnPickerItem,
  createColumnOptions,
  createCustomLoad,
  createCustomSave,
  createGridOptions,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { format } from 'date-fns';
import { DxPopupModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { exportDataGrid } from 'devextreme/excel_exporter';
import dxDataGrid, { Column, ContextMenuPreparingEvent, FilterRow, InitializedEvent } from 'devextreme/ui/data_grid';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

export const measurementSummary_showOnlyFromCurrentDrawing_settingsKey =
  'measurementSummary_showOnlyFromCurrentDrawing';
export const measurementSummary_hiddenColumns_settingsKey = 'measurementSummary_hiddenColumns';
export const measurementSummary_grid_settingsKey = 'mep-measurement-summary_grid';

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
  workspaceName: string;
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
  private filterRowOptions: FilterRow = null;
  columnPickerItems: ColumnPickerItem[] = [];
  private readonly columnPickerPaddingHeightOffset = 100;
  columnPickerMaxHeight = signal<string>(null);
  private readonly dxGridInstance = signal<dxDataGrid>(undefined);
  fileSaver: fileSaverType = { saveAs };
  excelExporter: excelExporterType = { exportDataGrid };

  constructor(
    private annotationLayersApi: AnnotationLayersApi,
    private drawingsApi: DrawingsApi,
    private elementRef: ElementRef<HTMLElement>,
    private estimatesApi: EstimatesApi,
    private measurementsFacade: MeasurementsFacade,
    private mepToastService: MepToastService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService,
    private userSettingsApi: UserSettingsApi
  ) {
    this.measurementsFacade.measurementIdToSelect$.pipe(takeUntilDestroyed()).subscribe((id) => {
      if (id) {
        this.dxGridInstance()?.selectRows([id], false);
        this.dxGridInstance()?.navigateToRow(id);
      }
    });

    effect(() => {
      this.setGridVisibleColumns();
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
          workspaceName: measurement.workspaceNames[0],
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
        dataField: 'quantity',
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
        dataField: 'workspaceName',
        caption: this.translate('workspace'),
        allowSorting: true,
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

  readonly hiddenColumns = this.userSettingsApi.linkedSetting<string[]>(
    measurementSummary_hiddenColumns_settingsKey,
    []
  );

  private readonly gridOptionsSorting: MEPGridOptions['sorting'] = { mode: 'multiple' };

  readonly gridOptions = computed(() => {
    const gridOptions = createGridOptions({
      columns: this.columns(),
    });

    gridOptions.selection.mode = 'single';
    gridOptions.editing.mode = 'cell';
    gridOptions.sorting = this.gridOptionsSorting;
    gridOptions.scrolling.mode = 'virtual';
    gridOptions.filterRow.visible = true;
    gridOptions.filterRow.showOperationChooser = true;
    gridOptions.showContextMenu = true;
    gridOptions.showSortMenuItems = true;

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
    gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customSave: createCustomSave({
        userSettingsApi: this.userSettingsApi,
        storageKey: measurementSummary_grid_settingsKey,
        stateParts: ['columns', 'filterValues', 'filterPanel'],
      }),
      customLoad: createCustomLoad(
        {
          userSettingsApi: this.userSettingsApi,
          storageKey: measurementSummary_grid_settingsKey,
        },
        gridOptions.columns
      ),
    };

    gridOptions.dataSource = this.dataSource();

    return gridOptions;
  });

  private readonly columnsDataFields = [
    'layerId',
    'annotationDescription',
    'quantity',
    'count',
    'length',
    'area',
    'type',
    'uom',
    'drawingName',
    'userName',
    'workspace',
  ];
  private readonly linkedColumnsDataFields = ['itemDescription', 'isLinked'];

  private setGridVisibleColumns() {
    const dxGridInstance = this.dxGridInstance();
    if (!dxGridInstance) {
      return;
    }

    this.columnsDataFields.forEach((column) => {
      const isVisible = !this.hiddenColumns().includes(column);

      dxGridInstance.columnOption(column, 'visible', isVisible);
    });

    this.linkedColumnsDataFields.forEach((column) => {
      const isVisible = this.anyLinked() ? !this.hiddenColumns().includes(column) : false;

      dxGridInstance.columnOption(column, 'visible', isVisible);
    });
  }

  readonly isDownloadDisabled = computed(() => !this.measurementsFacade.selectedEstimateMeasurements().length);

  readonly showOnlyFromCurrentDrawing = this.userSettingsApi.linkedSetting(
    measurementSummary_showOnlyFromCurrentDrawing_settingsKey,
    false
  );

  async download() {
    const grid = this.dxGridInstance();

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(this.translate('title'));

    try {
      await this.excelExporter.exportDataGrid({
        component: grid,
        worksheet,
        selectedRowsOnly: false,
      });

      // headers and freeze/pin logic handling with an extra row if we have a band column ie (quantity)
      const hasBandColumns = grid.getVisibleColumns(0).some((col) => col.isBand);
      const headerRowCount = hasBandColumns ? 2 : 1;
      worksheet.views = [{ state: 'frozen', ySplit: headerRowCount }];
      worksheet.getRow(headerRowCount).alignment = { vertical: 'bottom' };

      worksheet.columns.forEach((column) => {
        let maxLength = 0;
        column.eachCell((cell) => {
          const text = String(cell.value);
          maxLength = Math.max(maxLength, text.length);

          // keep empty values empty, ensure numeric strings are stored as numbers in Excel for proper sorting and filtering
          if (typeof cell.value === 'string') {
            const trimmedValue = cell.value.trim();
            if (trimmedValue === '') {
              cell.value = '';
              return;
            }

            const asNumber = Number(trimmedValue);
            if (!isNaN(asNumber)) {
              cell.value = asNumber;
            }
          }
        });
        // fit column widths to data
        column.width = Math.max(maxLength + 2, 8);
      });

      // file title logic
      const estimateName = this.selectedEstimate().name;
      const currentDate = format(new Date(), 'yyyyMMdd');
      const fileName = `${estimateName}_${currentDate}.xlsx`;

      const buffer = await workbook.xlsx.writeBuffer();
      this.fileSaver.saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);

      this.mepToastService.success(
        this.translocoService.translate('sharedAnnotations.measurementSummary.toast.completeMsg')
      );
    } catch (error) {
      this.mepToastService.error(
        this.translocoService.translate('sharedAnnotations.measurementSummary.toast.errorNotification')
      );
    }
  }

  close() {
    this.measurementsFacade.setIsSummaryOpen(false);
  }

  setShowOnlyFromCurrentDrawing(showOnlyFromCurrentDrawing: boolean) {
    this.showOnlyFromCurrentDrawing.set(showOnlyFromCurrentDrawing);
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

  onColumnPickerHidden() {
    this.isColumnPickerVisible.set(false);
  }

  setupGridColumnPickerItems() {
    this.isColumnPickerVisible.set(!this.isColumnPickerVisible());

    if (!this.isColumnPickerVisible()) {
      return;
    }

    this.columnPickerMaxHeight.set(
      `${this.elementRef.nativeElement.clientHeight - this.columnPickerPaddingHeightOffset}px`
    );

    this.setupColumnPickerItems();
  }

  private setupColumnPickerItems() {
    const columns = this.columns();
    const visibleColumns = this.getVisibleColumns(this.dxGridInstance().getVisibleColumns());

    this.columnPickerItems = columns
      .filter((column) => column.showInColumnChooser && column.visible)
      .map((column) => this.createColumnPickerItem(column, undefined, visibleColumns))
      .sort((a, b) => a.text.localeCompare(b.text))
      .map((item) => {
        if (item?.children?.length > 0) {
          item.children = item.children.sort((a, b) => a.text.localeCompare(b.text));
        }
        return item;
      });
  }

  private getVisibleColumns(visibleColumns: Column[]) {
    let visibleColumnsWithBands = [...visibleColumns];

    let headerLevel = 0;
    let isVisibleLevelColumnsBand = false;
    //add bands columns from all levels to visible columns
    do {
      const visibleLevelColumnsBand = this.dxGridInstance()
        .getVisibleColumns(headerLevel)
        .filter((column) => column.isBand);
      if (visibleLevelColumnsBand.length > 0) {
        isVisibleLevelColumnsBand = true;
        visibleColumnsWithBands = [...visibleColumnsWithBands, ...visibleLevelColumnsBand];
      } else {
        isVisibleLevelColumnsBand = false;
      }
      headerLevel++;
    } while (isVisibleLevelColumnsBand);

    return visibleColumnsWithBands;
  }

  private createColumnPickerItem(column: Column, parentColumn: Column, visibleColumns: Column[]): ColumnPickerItem {
    const isParent = column.columns ? true : false;
    const childColumnPickerItems = isParent
      ? column.columns.map((childColumn: Column) => this.createColumnPickerItem(childColumn, column, visibleColumns))
      : [];
    const notAllChildrenSelected =
      isParent && column.columns.some((child: Column) => !this.isVisibleColumn(child, visibleColumns));

    return {
      key: column.dataField,
      text: column.caption,
      parentKey: parentColumn?.dataField,
      expanded: isParent,
      isSelected: this.isVisibleColumn(column, visibleColumns),
      children: childColumnPickerItems,
      isIndeterminate: notAllChildrenSelected && this.isVisibleColumn(column, visibleColumns),
      disabled: !column.allowHiding,
    };
  }

  private isVisibleColumn(column: Column, visibleColumns: Column[]): boolean {
    const isHidden = this.hiddenColumns().some((hiddenColumn) => hiddenColumn === column.dataField);

    if (isHidden) {
      return false;
    }

    return visibleColumns.some((visibleColumn) => visibleColumn.dataField === column.dataField);
  }

  onColumnPickerSelectionChanged(e: { selection: ColumnPickerItem[] }) {
    this.dxGridInstance().beginUpdate();

    const hiddenColumns: string[] = [];
    const visibleColumns: string[] = [];
    e.selection.forEach((item) => {
      this.dxGridInstance().columnOption(item.key, 'visible', item.isSelected);

      if (item.isSelected) {
        visibleColumns.push(item.key);
      } else {
        hiddenColumns.push(item.key);
      }
    });
    this.setVisibleColumns(visibleColumns, hiddenColumns);

    this.dxGridInstance().refresh();
    this.dxGridInstance().endUpdate();
  }

  private setVisibleColumns(visibleColumns: string[], hiddenColumns: string[]) {
    this.hiddenColumns.update((columns) => {
      const updatedColumns = columns.filter((column) => !visibleColumns.includes(column));
      const updatedHiddenColumns = [...updatedColumns, ...hiddenColumns];

      return updatedHiddenColumns;
    });
  }

  onMepGridInit(initialized: InitializedEvent) {
    this.dxGridInstance.set(initialized.component);
  }
}
