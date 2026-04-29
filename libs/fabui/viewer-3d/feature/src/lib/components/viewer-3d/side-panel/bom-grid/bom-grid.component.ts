import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, EventEmitter, inject, Input, Output, Renderer2, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import DevExpress from 'devextreme';
import { DxDataGridModule } from 'devextreme-angular';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
// @ts-ignore - exceljs doesn't provide type definitions
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import { debounceTime, Subject } from 'rxjs';

import StateStoring = DevExpress.common.grids.StateStoring;

// Storage keys for data persistence
const STORAGE_KEYS = {
  GRID_STATE: 'dataGridStorage'
} as const;

const MEASUREMENT_FORMAT_OPTIONS: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

const GROUP_CHECKBOX_PROP = '__fabuiGroupCheckbox';
const GROUP_CHECKBOX_KEY_PROP = '__fabuiGroupCheckboxKey';
const GROUP_CHECKBOX_INDEX_PROP = '__fabuiGroupCheckboxIndex';

type GroupSummaryEvent = { value?: number | null };
type GroupableColumn = {
  groupIndex?: number;
  caption?: string;
  dataField?: string;
  selector?: string | ((row: BOMItem) => unknown);
};

type GroupCheckboxElement = HTMLElement & {
  dataset: DOMStringMap & {
    groupKey?: string;
    groupIndex?: string;
    handlerBound?: string;
  };
};

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [DxDataGridModule, ModusWcButton, ModusWcIcon, TranslocoModule],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomGridComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly renderer = inject(Renderer2);
  private readonly translocoService = inject(TranslocoService, { optional: true });

  private closeButtonWiringTimeoutId: number | null = null;
  private closeButtonUnlistenFn: (() => void) | null = null;
  private readonly groupPanelChanges$ = new Subject<void>();
  selectedItemsCount = 0;

  @Input() items: BOMItem[] = [];
  @Input() gridContainerSelector: string = '.grid-wrapper';
  @Output() readonly gridOptionChanged = new EventEmitter<DxDataGridTypes.OptionChangedEvent>();
  @Output() readonly itemsSelected = new EventEmitter<BOMItem[]>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;
  @ViewChild('gridContainer', { static: false }) gridContainer?: ElementRef<HTMLElement>;

  readonly stateStoring: StateStoring = {
    type: 'localStorage',
    enabled: true,
    storageKey: STORAGE_KEYS.GRID_STATE
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeButtonWiringTimeoutId !== null) {
        clearTimeout(this.closeButtonWiringTimeoutId);
      }
      this.closeButtonUnlistenFn?.();
    });

    // Use RxJS debounceTime for group panel updates instead of manual timeout management
    this.groupPanelChanges$
      .pipe(debounceTime(50), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.addGroupPanelCloseButtons());
  }

  /**
   * Format weight value with proper localization
   */
  formatWeight(value: number | undefined): string {
    return this.formatMeasurement(value, 'lb');
  }

  /**
   * Format length value with proper localization
   */
  formatLength(value: number | undefined): string {
    return this.formatMeasurement(value, 'ft');
  }

  private formatMeasurement(value: number | undefined, unit: 'lb' | 'ft'): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', MEASUREMENT_FORMAT_OPTIONS)} ${unit}`;
  }

  /**
   * Toggle column chooser visibility
   */
  toggleColumnChooser(): void {
    if (!this.dataGrid?.instance) return;

    this.dataGrid.instance.showColumnChooser();

    this.ensureColumnChooserCloseButton();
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
      this.closeButtonUnlistenFn = this.renderer.listen(closeButton, 'click', () => this.dataGrid?.instance.hideColumnChooser());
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

  /**
   * Handle grid option changes and broadcast to parent
   */
  onGridOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    this.gridOptionChanged.emit(event);

    if (
      event.fullName?.includes('.groupIndex') ||
      event.name === 'columns' ||
      event.name === 'grouping'
    ) {
      this.scheduleGroupPanelCloseButtons();
    }
  }

  onGridContentReady(): void {
    this.scheduleGroupPanelCloseButtons();
  }

  private scheduleGroupPanelCloseButtons(): void {
    this.groupPanelChanges$.next();
  }

  private addGroupPanelCloseButtons(): void {
    if (!this.dataGrid?.instance) return;

    const scopeRoot = this.getGroupPanelScopeRoot();
    if (!scopeRoot) return;

    const panelItems = scopeRoot.querySelectorAll<HTMLElement>('.dx-group-panel-item');
    panelItems.forEach((item) => {
      if (item.querySelector('.group-panel-close-btn')) {
        return;
      }

      const closeBtn = this.renderer.createElement('span');
      this.renderer.addClass(closeBtn, 'group-panel-close-btn');
      this.renderer.addClass(closeBtn, 'modus-icons');
      this.renderer.setProperty(closeBtn, 'textContent', 'close');
      this.renderer.setAttribute(closeBtn, 'aria-label', 'Remove group');
      this.renderer.listen(closeBtn, 'click', (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        this.ungroupColumnForItem(item, scopeRoot);
      });

      this.renderer.appendChild(item, closeBtn);
    });
  }

  private getGroupPanelScopeRoot(): HTMLElement | null {
    const container = this.gridContainer?.nativeElement;
    if (!container) return null;

    return container.closest('.fabui-side-panel-resizable') ?? container;
  }

  private ungroupColumnForItem(item: HTMLElement, scopeRoot: HTMLElement): void {
    if (!this.dataGrid?.instance) return;

    const panelItems = Array.from(scopeRoot.querySelectorAll('.dx-group-panel-item'));
    const clickedIndex = panelItems.indexOf(item);

    const groupedColumns = this.dataGrid.instance
      .getVisibleColumns()
      .filter((column): column is GroupableColumn => {
        const typedColumn = column as GroupableColumn;
        return typeof typedColumn.groupIndex === 'number' && typedColumn.groupIndex >= 0;
      })
      .sort((left, right) => (left.groupIndex ?? 0) - (right.groupIndex ?? 0));

    const targetColumn = clickedIndex >= 0 ? groupedColumns[clickedIndex] : undefined;
    if (!targetColumn?.dataField) return;

    this.dataGrid.instance.columnOption(targetColumn.dataField, 'groupIndex', -1);
  }

  /**
   * Get current grid state
   */
  getGridState(): unknown {
    return this.dataGrid?.instance?.state();
  }

  /**
   * Apply state to grid
   */
  applyGridState(state: unknown): void {
    if (this.dataGrid?.instance && state) {
      this.dataGrid.instance.state(state as object);
    }
  }

  /**
   * Hide column chooser
   */
  hideColumnChooser(): void {
    this.dataGrid?.instance?.hideColumnChooser();
  }

  onRowClick(event: DxDataGridTypes.RowClickEvent): void {
    const eventTarget = event.event?.target as HTMLElement | null;
    const isCheckboxClick = eventTarget?.closest('td.dx-command-select') !== null;
    const isDirectCheckboxClick = eventTarget?.closest('.dx-select-checkbox') !== null
      || eventTarget?.closest('.dx-checkbox') !== null;

    if (event.rowType === 'group' && (isCheckboxClick || isDirectCheckboxClick)) {
      this.onGroupRowCheckboxClick({ row: event, event: event.event });
      return;
    }

    if (isCheckboxClick || isDirectCheckboxClick) {
      return;
    }

    if (event.rowType === 'group') {
      // Let DevExtreme handle expand/collapse via expandMode="rowClick"
      return;
    }

    if (event.rowType === 'data') {
      const rowKey = event.key;
      if (this.dataGrid.instance.isRowSelected(rowKey)) {
        this.dataGrid.instance.deselectRows([rowKey]);
      } else {
        this.dataGrid.instance.selectRows([rowKey], true);
      }
    }

  }

  onSelectionChanged(event: DxDataGridTypes.SelectionChangedEvent): void {
    if (!this.dataGrid?.instance) {
      return;
    }

    const grid = this.dataGrid.instance;
    const selectedRowKeys = event.selectedRowKeys || [];
    const visibleRows = grid.getVisibleRows();
    const groupRowsSelected: Array<{ key: unknown; groupIndex?: number }> = [];

    selectedRowKeys.forEach((key) => {
      const row = visibleRows.find((visibleRow) => visibleRow.key === key);
      if (row?.rowType === 'group') {
        groupRowsSelected.push({ key: row.key, groupIndex: row.groupIndex });
      }
    });

    if (groupRowsSelected.length > 0) {
      const allChildKeys: unknown[] = [];
      groupRowsSelected.forEach((groupRow) => {
        allChildKeys.push(...this.getGroupChildrenKeys(groupRow.key, groupRow.groupIndex ?? 0));
      });

      grid.deselectRows(groupRowsSelected.map((groupRow) => groupRow.key));
      if (allChildKeys.length > 0) {
        grid.selectRows(allChildKeys, true);
      }
    }

    const emittedSelectedItems = (grid.getSelectedRowsData() || event.selectedRowsData || []) as BOMItem[];
    this.emitSelectedItems(emittedSelectedItems);
    this.updateAllGroupSelectionCheckboxes();
  }

  private emitSelectedItems(items: BOMItem[]): void {
    this.itemsSelected.emit(items);
    this.selectedItemsCount = items.length;
    this.dataGrid?.instance?.repaint();
  }

  onRowPrepared(event: DxDataGridTypes.RowPreparedEvent): void {
    if (event.rowType !== 'group' || !event.rowElement || !this.dataGrid?.instance) {
      return;
    }

    const rowElement = event.rowElement as HTMLElement;
    const selectCell = rowElement.querySelector('td.dx-command-select') as HTMLElement | null;
    if (!selectCell) {
      return;
    }

    let checkbox = selectCell.querySelector('.dx-select-checkbox') as GroupCheckboxElement | null;
    if (!checkbox) {
      checkbox = document.createElement('div') as GroupCheckboxElement;
      checkbox.className = 'dx-select-checkbox dx-checkbox';
      checkbox.setAttribute('role', 'checkbox');
      checkbox.setAttribute('tabindex', '0');
      checkbox.setAttribute('aria-label', 'Select group');

      const checkboxIcon = document.createElement('span');
      checkboxIcon.className = 'dx-checkbox-icon';
      checkbox.appendChild(checkboxIcon);

      selectCell.appendChild(checkbox);
    }

    checkbox.dataset.groupKey = JSON.stringify(event.key);
    checkbox.dataset.groupIndex = String(event.groupIndex ?? 0);
    (checkbox as unknown as Record<string, unknown>)[GROUP_CHECKBOX_KEY_PROP] = event.key;
    (checkbox as unknown as Record<string, unknown>)[GROUP_CHECKBOX_INDEX_PROP] = event.groupIndex ?? 0;

    (rowElement as unknown as Record<string, unknown>)[GROUP_CHECKBOX_PROP] = checkbox;

    if (checkbox.dataset.handlerBound !== 'true') {
      checkbox.dataset.handlerBound = 'true';

      checkbox.addEventListener('click', (nativeEvent) => {
        nativeEvent.stopPropagation();
        const checkboxKey = (checkbox as unknown as Record<string, unknown>)[GROUP_CHECKBOX_KEY_PROP];
        const checkboxIndex = (checkbox as unknown as Record<string, unknown>)[GROUP_CHECKBOX_INDEX_PROP];
        this.onGroupRowCheckboxClick({
          row: {
            rowType: 'group',
            key: checkboxKey,
            groupIndex: typeof checkboxIndex === 'number' ? checkboxIndex : Number.parseInt(`${checkboxIndex ?? 0}`, 10) || 0
          },
          event: nativeEvent
        });
      });

      checkbox.addEventListener('keydown', (nativeEvent) => {
        const keyboardEvent = nativeEvent as KeyboardEvent;
        if (keyboardEvent.key !== 'Enter' && keyboardEvent.key !== ' ') {
          return;
        }

        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();
        const checkboxKey = (checkbox as unknown as Record<string, unknown>)[GROUP_CHECKBOX_KEY_PROP];
        const checkboxIndex = (checkbox as unknown as Record<string, unknown>)[GROUP_CHECKBOX_INDEX_PROP];
        this.onGroupRowCheckboxClick({
          row: {
            rowType: 'group',
            key: checkboxKey,
            groupIndex: typeof checkboxIndex === 'number' ? checkboxIndex : Number.parseInt(`${checkboxIndex ?? 0}`, 10) || 0
          },
          event: keyboardEvent
        });
      });
    }

    this.updateGroupCheckboxState(checkbox, event.key, event.groupIndex ?? 0);
  }

  onGroupRowCheckboxClick(event: { row: { rowType?: string; key?: unknown; groupIndex?: number }; event?: Event }): void {
    if (!this.dataGrid?.instance) {
      return;
    }

    if (event.event) {
      event.event.stopPropagation();
      event.event.preventDefault();
    }

    if (event.row.rowType !== 'group') {
      return;
    }

    const groupKey = event.row.key;
    const groupIndex = event.row.groupIndex ?? 0;
    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    if (childKeys.length === 0) {
      return;
    }

    if (this.isGroupFullySelected(groupKey, groupIndex)) {
      this.dataGrid.instance.deselectRows(childKeys);
    } else {
      this.dataGrid.instance.selectRows(childKeys, true);
    }
  }

  private updateAllGroupSelectionCheckboxes(): void {
    if (!this.dataGrid?.instance) {
      return;
    }

    const grid = this.dataGrid.instance;
    const visibleRows = grid.getVisibleRows();
    const groupRows = visibleRows.filter((row) => row.rowType === 'group');

    groupRows.forEach((groupRow) => {
      const visibleRowIndex = visibleRows.indexOf(groupRow);
      const rowElement = grid.getRowElement(visibleRowIndex);
      const element = Array.isArray(rowElement) ? rowElement[0] : rowElement;
      if (!element) {
        return;
      }

      const cachedCheckbox = (element as unknown as Record<string, unknown>)[GROUP_CHECKBOX_PROP] as HTMLElement | undefined;
      const checkbox = cachedCheckbox ?? (element.querySelector('.dx-select-checkbox') as HTMLElement | null);
      if (!checkbox) {
        return;
      }

      this.updateGroupCheckboxState(checkbox, groupRow.key, groupRow.groupIndex ?? 0);
    });
  }

  private updateGroupCheckboxState(checkbox: HTMLElement, groupKey: unknown, groupIndex: number): void {
    const isFullySelected = this.isGroupFullySelected(groupKey, groupIndex);
    const isPartiallySelected = this.isGroupPartiallySelected(groupKey, groupIndex);

    if (isFullySelected) {
      checkbox.classList.add('dx-checkbox-checked');
      checkbox.classList.remove('dx-checkbox-indeterminate');
      checkbox.setAttribute('aria-checked', 'true');
    } else if (isPartiallySelected) {
      checkbox.classList.add('dx-checkbox-indeterminate');
      checkbox.classList.remove('dx-checkbox-checked');
      checkbox.setAttribute('aria-checked', 'mixed');
    } else {
      checkbox.classList.remove('dx-checkbox-checked');
      checkbox.classList.remove('dx-checkbox-indeterminate');
      checkbox.setAttribute('aria-checked', 'false');
    }

    void checkbox.offsetHeight;
  }

  private isGroupFullySelected(groupKey: unknown, groupIndex: number): boolean {
    if (!this.dataGrid?.instance) {
      return false;
    }

    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    if (childKeys.length === 0) {
      return false;
    }

    return childKeys.every((key) => this.dataGrid.instance.isRowSelected(key));
  }

  private isGroupPartiallySelected(groupKey: unknown, groupIndex: number): boolean {
    if (!this.dataGrid?.instance) {
      return false;
    }

    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    if (childKeys.length === 0) {
      return false;
    }

    const selectedCount = childKeys.filter((key) => this.dataGrid.instance.isRowSelected(key)).length;
    return selectedCount > 0 && selectedCount < childKeys.length;
  }

  private getGroupChildrenKeys(groupKey: unknown, groupIndex: number): unknown[] {
    if (!this.dataGrid?.instance) {
      return [];
    }

    const groupedColumns = this.getGroupedColumns();
    if (groupedColumns.length <= groupIndex) {
      return [];
    }

    const groupKeyPath = Array.isArray(groupKey) ? groupKey : [groupKey];
    const keys = this.items
      .filter((item) => this.matchesGroupPath(item, groupedColumns, groupKeyPath, groupIndex))
      .map((item) => this.dataGrid.instance.keyOf(item));

    return keys.filter((key) => key !== undefined);
  }

  private getGroupedColumns(): GroupableColumn[] {
    if (!this.dataGrid?.instance) {
      return [];
    }

    return this.dataGrid.instance
      .getVisibleColumns()
      .filter((column): column is GroupableColumn => {
        const typedColumn = column as GroupableColumn;
        return typeof typedColumn.groupIndex === 'number' && typedColumn.groupIndex >= 0;
      })
      .sort((left, right) => (left.groupIndex ?? 0) - (right.groupIndex ?? 0));
  }

  private matchesGroupPath(
    item: BOMItem,
    groupedColumns: GroupableColumn[],
    groupKeyPath: unknown[],
    groupIndex: number
  ): boolean {
    for (let level = 0; level <= groupIndex; level++) {
      const levelColumn = groupedColumns[level];
      if (!levelColumn) {
        return false;
      }

      const fieldOrSelector = levelColumn.selector ?? levelColumn.dataField;
      if (!fieldOrSelector) {
        return false;
      }

      const itemValue = typeof fieldOrSelector === 'function'
        ? fieldOrSelector(item)
        : item[fieldOrSelector as keyof BOMItem];

      if (JSON.stringify(itemValue) !== JSON.stringify(groupKeyPath[level])) {
        return false;
      }
    }

    return true;
  }

  // Group totals formatting
  formatGroupQuantity(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  formatGroupWeight(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatGroupLength(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ft`;
  }

  formatGroupCount = (e: GroupSummaryEvent): string => {
    const count = (e.value ?? 0).toLocaleString('en-US');
    return this.translocoService?.translate('viewer3D.summary.count', { count }) ?? `Count: ${count}`;
  };

  formatSelectedItemsCount = (): string => {
    const count = this.selectedItemsCount.toLocaleString('en-US');
    return this.translocoService?.translate('viewer3D.summary.selected', { count }) ?? `${count} selected`;
  };
}

