import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  Renderer2,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BOMItem } from '@hcworkspace/fabui/bill-of-materials/models';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ModusWcButton, ModusWcIcon, ModusWcTextInput } from '@trimble-oss/moduswebcomponents-angular';
import DevExpress from 'devextreme';
import { DxDataGridModule } from 'devextreme-angular';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
// @ts-ignore - exceljs doesn't provide type definitions
import {
  formatLength as formatLengthUtil,
  formatWeight as formatWeightUtil,
} from '@hcworkspace/fabui/shared/common/util';
import { BomPartsDataSourceBuilderService } from '@hcworkspace/fabui/bill-of-materials/data-access';
import DataSource from 'devextreme/data/data_source';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import StateStoring = DevExpress.common.grids.StateStoring;

// Storage keys for data persistence
const STORAGE_KEYS = {
  GRID_STATE: 'dataGridStorage',
} as const;

/**
 * The DX `dataField` names that map to Corsa groupBy fields. Only columns with these
 * dataFields will be considered when computing the dynamic BOM group field list.
 */
const BOM_GROUPABLE_DX_FIELDS = new Set(['productName', 'domain', 'category', 'partType', 'size']);

/**
 * Default BOM group columns (DX camelCase names) matching the template's initial
 * visible state: productName always shown, domain/category/size visible, partType hidden.
 * familyName has no grid column and is therefore never included.
 */
const DEFAULT_BOM_GROUP_DX_FIELDS = ['productName', 'domain', 'category', 'size'];

type GroupSummaryEvent = { value: string | number | Date; valueText: string };

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [DxDataGridModule, ModusWcButton, ModusWcIcon, ModusWcTextInput, TranslocoModule],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BomPartsDataSourceBuilderService],
})
export class BomGridComponent implements OnInit, OnChanges {
  private readonly destroyRef = inject(DestroyRef);
  private readonly renderer = inject(Renderer2);
  private readonly translocoService = inject(TranslocoService, { optional: true });
  private readonly bomPartsDataSourceBuilderService = inject(BomPartsDataSourceBuilderService);

  private closeButtonWiringTimeoutId: number | null = null;
  private closeButtonUnlistenFn: (() => void) | null = null;
  private readonly bomGroupFieldsUpdate$ = new Subject<void>();
  private readonly bomSearchUpdate$ = new Subject<string>();
  bomSearchTerm = '';
  selectedItemsCount = 0;
  /**
   * Client-side map of selected BOMItem data keyed by row key.
   * Used to avoid calling getSelectedRowsData() for individual row selections, which
   * would send an id-based filter to the Corsa API and cause a 400 error.
   * Populated eagerly in onRowClick; rebuilt from the server only on Select All.
   */
  private readonly selectedRowsMap = new Map<unknown, BOMItem>();

  dataSource!: DataSource;

  readonly remoteOperations = {
    filtering: true,
    sorting: true,
    paging: true,
    grouping: true,
    groupPaging: true,
    summary: true,
  };

  @Input() gridContainerSelector: string = '.grid-wrapper';
  @Input() projectId: string | null = null;
  @Input() modelId: string | null = null;
  @Output() readonly gridOptionChanged = new EventEmitter<DxDataGridTypes.OptionChangedEvent>();
  @Output() readonly itemsSelected = new EventEmitter<BOMItem[]>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;
  @ViewChild('gridContainer', { static: false }) gridContainer?: ElementRef<HTMLElement>;

  readonly stateStoring: StateStoring = {
    type: 'custom',
    enabled: true,
    customSave: (state: object): void => {
      const stateToSave = { ...(state as Record<string, unknown>) };
      delete stateToSave['selectedRowKeys'];
      delete stateToSave['selectionFilter'];
      try {
        localStorage.setItem(STORAGE_KEYS.GRID_STATE, JSON.stringify(stateToSave));
      } catch {
        // Quota exceeded or private-browsing restriction � silently ignore
      }
    },
    customLoad: (): Promise<object | null> => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.GRID_STATE);
        return Promise.resolve(raw ? (JSON.parse(raw) as object) : null);
      } catch {
        return Promise.resolve(null);
      }
    },
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeButtonWiringTimeoutId !== null) {
        clearTimeout(this.closeButtonWiringTimeoutId);
      }
      this.closeButtonUnlistenFn?.();
    });

    // Debounce column visibility/grouping changes and re-sync BOM group fields.
    this.bomGroupFieldsUpdate$
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.syncBomGroupFieldsWithGrid());

    // Debounce search input to avoid reloading the datasource on every keystroke.
    this.bomSearchUpdate$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.bomPartsDataSourceBuilderService.setSearchPattern(value);
      });
  }

  ngOnInit(): void {
    // Set initial BOM group fields based on template defaults before building the datasource,
    // so the first Corsa request uses the correct fields.
    this.bomPartsDataSourceBuilderService.setBomGroupColumns(DEFAULT_BOM_GROUP_DX_FIELDS);
    this.dataSource = this.bomPartsDataSourceBuilderService.getDataSource(
      this.projectId ?? undefined,
      this.modelId ?? undefined,
      this.bomSearchTerm
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.dataSource) return;
    if (changes['projectId'] || changes['modelId']) {
      this.dataSource = this.bomPartsDataSourceBuilderService.getDataSource(
        this.projectId ?? undefined,
        this.modelId ?? undefined,
        this.bomSearchTerm
      );
    }
  }

  refreshData(): void {
    this.dataSource.reload();
  }

  onOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    this.gridOptionChanged.emit(event);
    // Trigger BOM group field re-sync when column visibility or grouping changes.
    if (event.fullName.includes('.visible') || event.fullName.includes('.groupIndex')) {
      this.bomGroupFieldsUpdate$.next();
    }
  }

  private syncBomGroupFieldsWithGrid(): void {
    const instance = this.dataGrid?.instance;
    if (!instance) return;

    const count = instance.columnCount();
    const activeDxFields: string[] = [];
    for (let i = 0; i < count; i++) {
      const dataField = instance.columnOption(i, 'dataField') as string | undefined;
      if (!dataField || !BOM_GROUPABLE_DX_FIELDS.has(dataField)) continue;
      const visible = instance.columnOption(i, 'visible') as boolean | undefined;
      const groupIndex = instance.columnOption(i, 'groupIndex') as number | undefined;
      if (visible === true || (typeof groupIndex === 'number' && groupIndex >= 0)) {
        activeDxFields.push(dataField);
      }
    }
    this.bomPartsDataSourceBuilderService.setBomGroupColumns(activeDxFields);
  }

  /**
   * Format length value from mm input.
   * Displays fractional feet/inches for en-US, or mm/m for all other locales.
   */
  formatLength(mm: number | undefined | null): string {
    return formatLengthUtil(mm === 0 ? undefined : mm);
  }

  /**
   * Format weight value from kg input.
   * Displays lb for en-US, or kg for all other locales.
   */
  formatWeight(kg: number | undefined | null): string {
    return formatWeightUtil(kg === 0 ? undefined : kg);
  }

  /**
   * Toggle column chooser visibility
   */
  toggleColumnChooser(): void {
    if (!this.dataGrid?.instance) return;

    this.dataGrid.instance.showColumnChooser();

    this.ensureColumnChooserCloseButton();
  }

  onBomSearchTermChange(value: string): void {
    this.bomSearchTerm = value;
    this.bomSearchUpdate$.next(value);
  }

  /**
   * Ensure column chooser has proper close button styling and functionality
   */
  private ensureColumnChooserCloseButton(): void {
    if (this.closeButtonWiringTimeoutId !== null) {
      clearTimeout(this.closeButtonWiringTimeoutId);
    }

    this.closeButtonWiringTimeoutId = window.setTimeout(() => {
      this.closeButtonWiringTimeoutId = null;

      const popup = document.querySelector('.dx-popup-wrapper .dx-overlay-content') as HTMLElement | null;
      if (!popup) return;

      const closeButton = popup.querySelector('.dx-popup-title-close, .dx-closebutton') as HTMLElement | null;
      if (!closeButton) return;

      // Remove previous listener if it exists
      this.closeButtonUnlistenFn?.();

      this.renderer.setProperty(closeButton, 'textContent', 'X');
      this.renderer.setAttribute(closeButton, 'aria-label', 'Close column chooser');
      this.closeButtonUnlistenFn = this.renderer.listen(closeButton, 'click', () =>
        this.dataGrid?.instance.hideColumnChooser()
      );
    }, 100);
  }

  /**
   * Export grid data to CSV
   */
  onExportGrid(): void {
    if (!this.dataGrid?.instance) return;

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();
    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.csv.writeBuffer().then((buffer: BlobPart) => {
        saveAs(
          new Blob([buffer], { type: 'application/octet-stream' }),
          `bom-export-${new Date().toISOString().split('T')[0]}.csv`
        );
      });
    });
  }

  getGridState(): unknown {
    return this.dataGrid?.instance?.state();
  }

  applyGridState(state: unknown): void {
    if (this.dataGrid?.instance && state) {
      const sanitized = { ...(state as Record<string, unknown>) };
      delete sanitized['selectedRowKeys'];
      delete sanitized['selectionFilter'];
      this.dataGrid.instance.state(sanitized as object);
    }
  }

  /**
   * Apply a selection received from an external source (e.g. detached BOM window)
   * without triggering a server-side filter call.
   * Pre-populates selectedRowsMap, then calls the DX API to update visual state.
   * onSelectionChanged fires synchronously for the individual-row path, reading from the map.
   */
  applyExternalSelection(items: BOMItem[]): void {
    if (!this.dataGrid?.instance) return;

    this.selectedRowsMap.clear();
    items.forEach((item) => this.selectedRowsMap.set(item.id, item));

    const grid = this.dataGrid.instance;
    if (items.length === 0) {
      grid.clearSelection();
    } else {
      const keys = items.map((item) => item.id);
      grid.selectRows(keys, false);
    }
  }

  hideColumnChooser(): void {
    this.dataGrid?.instance?.hideColumnChooser();
  }

  onRowClick(event: DxDataGridTypes.RowClickEvent): void {
    const eventTarget = event.event?.target as HTMLElement | null;
    const isCheckboxClick = eventTarget?.closest('td.dx-command-select') !== null;
    const isDirectCheckboxClick =
      eventTarget?.closest('.dx-select-checkbox') !== null || eventTarget?.closest('.dx-checkbox') !== null;

    if (isCheckboxClick || isDirectCheckboxClick) {
      return;
    }

    // Clicking row toggles selection.
    // In deferred mode, isRowSelected() requires the data object (not just the key).
    // Update selectedRowsMap BEFORE calling selectRows/deselectRows because those fire
    // onSelectionChanged synchronously and the map must already reflect the new state.
    if (event.rowType === 'data' && this.dataGrid?.instance) {
      const grid = this.dataGrid.instance;
      if (grid.isRowSelected(event.data)) {
        this.selectedRowsMap.delete(event.key);
        grid.deselectRows([event.key]);
      } else {
        this.selectedRowsMap.set(event.key, event.data as BOMItem);
        grid.selectRows([event.key], true);
      }
    }
  }

  onSelectionChanged(_event: DxDataGridTypes.SelectionChangedEvent): void {
    if (!this.dataGrid?.instance) {
      return;
    }

    const grid = this.dataGrid.instance;
    // selectionFilter: null = Select All, [] / non-array = none, array = specific rows.
    const selectionFilter = grid.option('selectionFilter') as unknown[] | null;

    if (selectionFilter === null) {
      // Select All path: getSelectedRowsData() sends no id filter to Corsa � safe to call.
      const result = grid.getSelectedRowsData() as Promise<BOMItem[]>;
      result.then((items) => {
        const selected = items ?? [];
        this.selectedRowsMap.clear();
        selected.forEach((item) => this.selectedRowsMap.set(item.id, item));
        this.emitSelectedItems(selected);
      });
    } else if (!Array.isArray(selectionFilter) || selectionFilter.length === 0) {
      // Deselect All path.
      this.selectedRowsMap.clear();
      this.emitSelectedItems([]);
    } else {
      // Individual row selection/deselection path.
      // Sync currently visible rows into the map using in-memory isRowSelected(data) �
      // this avoids calling getSelectedRowsData() which would send an id-based filter
      // to the Corsa API and cause a 400 error.
      // Rows pre-populated via onRowClick (row-click path) are already in the map.
      const visibleRows = grid.getVisibleRows();
      for (const row of visibleRows) {
        if (row.rowType !== 'data') continue;
        if (grid.isRowSelected(row.data)) {
          this.selectedRowsMap.set(row.key, row.data as BOMItem);
        } else {
          this.selectedRowsMap.delete(row.key);
        }
      }
      this.emitSelectedItems(Array.from(this.selectedRowsMap.values()));
    }
  }

  onCellPrepared(e: any): void {
    if (e.rowType === 'header' && e.column && e.column.allowSorting === false && e.cellElement) {
      e.cellElement.style.cursor = 'default';
    }
  }

  private emitSelectedItems(items: BOMItem[]): void {
    this.itemsSelected.emit(items);
    this.selectedItemsCount = items.length;
    // this.dataGrid?.instance?.repaint(); // Rqd?
  }

  // Group totals formatting
  formatGroupQuantity(e: GroupSummaryEvent): string {
    const value = (e.value as number) ?? 0;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  formatGroupWeight(e: GroupSummaryEvent): string {
    const value = (e.value as number) ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatGroupLength(e: GroupSummaryEvent): string {
    const value = (e.value as number) ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ft`;
  }

  formatGroupCount = (e: GroupSummaryEvent): string => {
    const count = ((e.value as number) ?? 0).toLocaleString('en-US');
    return this.translocoService?.translate('billOfMaterials.summary.count', { count }) ?? `Count: ${count}`;
  };

  formatSelectedItemsCount = (): string => {
    const count = this.selectedItemsCount.toLocaleString('en-US');
    return this.translocoService?.translate('billOfMaterials.summary.selected', { count }) ?? `${count} selected`;
  };
}
