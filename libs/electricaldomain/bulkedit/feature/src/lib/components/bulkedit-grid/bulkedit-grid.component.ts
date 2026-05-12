import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, input, output, ViewChild, OnInit, OnChanges, OnDestroy, SimpleChanges, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { BulkEditColumnOptions, BulkEditGridOptions, BulkEditChangeEvent } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditFilterHeaderBtnDirective } from '../directives/bulkedit-filter-header-btn.directive';
import {
  ContentReadyEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  FocusedCellChangedEvent,
  OptionChangedEvent,
  RowUpdatingEvent,
  RowClickEvent,
  SavedEvent,
  SelectionChangedEvent,
  CellClickEvent,
} from 'devextreme/ui/data_grid';
import { CustomEuroClassEditorComponent } from '../custom-editors/euro-class/euro-class.component';

@Component({
  selector: 'bulkedit-grid',
  imports: [CommonModule, DxDataGridModule, BulkEditFilterHeaderBtnDirective, CustomEuroClassEditorComponent],
  templateUrl: './bulkedit-grid.component.html',
  styleUrl: './bulkedit-grid.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true
})
export class BulkEditGridComponent implements OnDestroy {
  dataSource = input.required<any[]>();
  gridOptions = input.required<BulkEditGridOptions>();
  columns = computed<BulkEditColumnOptions[]>(() =>
    (this.gridOptions()?.columns || []).map((column) => this.withNormalizedHeaderFilter(column))
  );

  /**
   * Normalizes header-filter items so they are derived from the column's rendered cell values.
   * This keeps header filters aligned with what users see in the grid and only exposes '(Blanks)'
   * when at least one displayed cell value is blank.
   */
  private withNormalizedHeaderFilter(column: BulkEditColumnOptions): BulkEditColumnOptions {
    const childColumns = column.columns?.map((childColumn) => this.withNormalizedHeaderFilter(childColumn));
    const originalHeaderFilter = column.headerFilter;
    const originalDataSource = originalHeaderFilter?.dataSource;
    const originalCalculateFilterExpression = column.calculateFilterExpression;
    const shouldUseDisplayValueHeaderFilter = this.shouldUseDisplayValueHeaderFilter(column);

    return {
      ...column,
      ...(childColumns ? { columns: childColumns } : {}),
      calculateFilterExpression: (filterValue: any, selectedFilterOperation: string | null, target: string) => {
        if (target === 'headerFilter' && shouldUseDisplayValueHeaderFilter) {
          return (rowData: any) => {
            const displayValue = this.resolveColumnDisplayValue(rowData, column);

            if (this.isBlankValue(filterValue)) {
              return this.isBlankValue(displayValue);
            }

            return String(displayValue) === String(filterValue);
          };
        }

        return originalCalculateFilterExpression?.(filterValue, selectedFilterOperation, target);
      },
      headerFilter: {
        ...originalHeaderFilter,
        dataSource: (options: any) => {
          if (shouldUseDisplayValueHeaderFilter) {
            options.dataSource = {
              store: this.buildDisplayValueHeaderFilterItems(column),
              paginate: false,
            };
            return;
          }

          if (typeof originalDataSource === 'function') {
            originalDataSource(options);
          } else if (originalDataSource) {
            options.dataSource = originalDataSource;
          }

          const source = options?.dataSource;
          if (!source) return;

          const previousPostProcess = source.postProcess;
          source.postProcess = (results: any[]) => {
            const processed = typeof previousPostProcess === 'function'
              ? previousPostProcess(results)
              : results;

            if (this.columnHasBlankValues(column)) {
              return processed;
            }

            return (processed ?? []).filter((item: any) => !this.isBlankHeaderFilterItem(item, column));
          };
        },
      },
    };
  }

  private shouldUseDisplayValueHeaderFilter(column: BulkEditColumnOptions): boolean {
    if (!column.dataField || column.allowHeaderFiltering === false || column.columns?.length) {
      return false;
    }

    const lookupDataSource = column.lookup?.dataSource;
    const hasLookupDataSource = typeof lookupDataSource === 'function'
      || (Array.isArray(lookupDataSource) && lookupDataSource.length > 0);

    return !hasLookupDataSource && !column.headerFilter?.dataSource;
  }

  private buildDisplayValueHeaderFilterItems(column: BulkEditColumnOptions): Array<Record<string, string | null>> {
    const seen = new Set<string>();
    let hasBlank = false;
    const valueField = column.lookup?.valueExpr || 'value';
    const displayField = typeof column.lookup?.displayExpr === 'string'
      ? column.lookup.displayExpr
      : 'text';

    for (const row of this.dataSource() ?? []) {
      const displayValue = this.resolveColumnDisplayValue(row, column);

      if (this.isBlankValue(displayValue)) {
        hasBlank = true;
        continue;
      }

      seen.add(String(displayValue));
    }

    const items = Array.from(seen)
      .sort((left, right) => left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' }))
      .map((value) => ({
        text: value,
        [valueField]: value,
        [displayField]: value,
      }));

    if (hasBlank) {
      items.push({
        text: '(Blanks)',
        [valueField]: null,
        [displayField]: '(Blanks)',
      });
    }

    return items;
  }

  private columnHasBlankValues(column: BulkEditColumnOptions): boolean {
    return (this.dataSource() ?? []).some((row) => this.isBlankValue(this.resolveColumnDisplayValue(row, column)));
  }

  private resolveColumnDisplayValue(rowData: any, column: BulkEditColumnOptions): any {
    if (!rowData || !column.dataField) return '';

    if (typeof column.calculateDisplayValue === 'function') {
      return column.calculateDisplayValue(rowData);
    }

    return rowData[column.dataField];
  }

  private isBlankValue(value: any): boolean {
    return value == null || String(value).trim() === '';
  }

  private isBlankHeaderFilterItem(item: any, column: BulkEditColumnOptions): boolean {
    if (!item || typeof item !== 'object') {
      return false;
    }

    const displayField = typeof column.lookup?.displayExpr === 'string'
      ? column.lookup.displayExpr
      : 'text';
    const itemText = item.text ?? item[displayField] ?? item.description ?? '';

    if (itemText === '(Blanks)') {
      return true;
    }

    return this.isBlankValue(itemText) && this.isBlankValue(item.value);
  }

  onBulkValueChanged = output<BulkEditChangeEvent>();
  onBulkEditApplied = output<BulkEditChangeEvent>();
  onBulkEditCanceled = output<{ column: string; affectedKeys: (string | number)[] }>();
  onSelectionChanged = output<SelectionChangedEvent>();
  onEditingStopped = output<{ data: any; column: string }>();
  onSaved = output<SavedEvent>();
  onCellValueChanged = output<any>();
  onEditingStart = output<EditingStartEvent>();
  onEditorPreparing = output<EditorPreparingEvent>();
  onRowUpdating = output<RowUpdatingEvent>();
  onRowClick = output<RowClickEvent>();
  onCellClick = output<CellClickEvent>();
  onContentReady = output<ContentReadyEvent>();
  onOptionChanged = output<OptionChangedEvent>();
  onFocusedCellChanged = output<FocusedCellChangedEvent>();
  onValidationErrorsChanged = output<boolean>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  @ViewChild(BulkEditFilterHeaderBtnDirective, { static: false }) private filterBtnDir?: BulkEditFilterHeaderBtnDirective;

  selectedRowKeys = signal<(string | number)[]>([]);

  get gridInstance() {
    return this.dataGrid?.instance;
  }

  get selectedRows() {
    return this.gridInstance?.getSelectedRowsData() || [];
  }

  ngOnDestroy(): void {
    this.filterBtnDir?.cleanup();
  }

  refresh(): void {
    this.gridInstance?.refresh();
  }

  clearFilters(): void {
    this.gridInstance?.clearFilter();
  }

  repaint(): void {
    this.gridInstance?.repaint();
  }

  handleCellValueChanged(event: any): void {
    this.gridOptions()?.onCellValueChanged?.(event);
    this.onBulkValueChanged.emit(event);
    this.onCellValueChanged.emit(event);
  }

  handleEditingStart(event: EditingStartEvent): void {
    this.gridOptions()?.onEditingStart?.(event);
    this.onEditingStart.emit(event);
  }

  handleEditorPreparing(event: EditorPreparingEvent): void {
    // Keep filter-row UX consistent across columns: lookup cells use search text input too.
    const preparingEvent = event as any;
    if (event.parentType === 'filterRow' && !!preparingEvent.lookup) {
      const originalOnValueChanged = event.editorOptions?.onValueChanged;
      event.editorName = 'dxTextBox';
      event.editorOptions = {
        ...event.editorOptions,
        mode: 'search',
        valueChangeEvent: 'keyup',
        onValueChanged: (args: any) => {
          event.setValue?.(args.value);
          originalOnValueChanged?.(args);
        },
      };
    }

    this.gridOptions()?.onEditorPreparing?.(event);
    this.onEditorPreparing.emit(event);
  }

  handleRowUpdating(event: RowUpdatingEvent): void {
    this.gridOptions()?.onRowUpdating?.(event);
    this.onRowUpdating.emit(event);
  }

  handleRowClick(event: RowClickEvent): void {
    this.gridOptions()?.onRowClick?.(event);
    this.onRowClick.emit(event);
  }

  handleCellClick(event: CellClickEvent): void {
    this.gridOptions()?.onCellClick?.(event);
    this.onCellClick.emit(event);
  }

  handleSelectionChanged(event: SelectionChangedEvent): void {
    this.selectedRowKeys.set(event.selectedRowKeys as (string | number)[]);
    this.gridOptions()?.onSelectionChanged?.(event);
    this.onSelectionChanged.emit(event);
    // console.log('Selected rows:', event.selectedRowsData);
  }

 handleContentReady(event: ContentReadyEvent): void {
  const gridElement = this.dataGrid?.instance?.element?.() as HTMLElement | undefined;
  if (gridElement) this.filterBtnDir?.sync(gridElement, this.dataGrid?.instance);
  this.gridOptions()?.onContentReady?.(event);
  this.onContentReady.emit(event);
}

handleOptionChanged(event: OptionChangedEvent): void {
  if (event.fullName?.startsWith('columns') || event.fullName?.includes('filter')) {
    const gridElement = this.dataGrid?.instance?.element?.() as HTMLElement | undefined;
    if (gridElement) this.filterBtnDir?.sync(gridElement, this.dataGrid?.instance);
  }
  this.gridOptions()?.onOptionChanged?.(event);
  this.onOptionChanged.emit(event);
}

  handleSaved(event: SavedEvent): void {
    this.gridOptions()?.onSaved?.(event);
    this.onSaved.emit(event);
  }

  handleFocusedCellChanged(event: FocusedCellChangedEvent): void {
    this.gridOptions()?.onFocusedCellChanged?.(event);
    this.onFocusedCellChanged.emit(event);
  }

  //
  // loadingEffect
  //

  loading = input<string | false>(false);
  
  private loadingEffect = effect(() => {
    const loadingMessage = this.loading();
  
    const instance = this.dataGrid?.instance;
    if (!instance) return;
  
    if (loadingMessage) {
      instance.beginCustomLoading(loadingMessage);
    } else {
      instance.endCustomLoading();
    }
  });

  //
  // Validation error tracking
  //

  handleRowValidating(event: any): void {
    this.gridOptions()?.onRowValidating?.(event);

    // !event.isValid signifies that there are validation errors in the current edit.
    this.onValidationErrorsChanged.emit(!event.isValid);
  }

  handleEditCanceled(event: any): void {
    this.gridOptions()?.onEditCanceled?.(event);

    // When the user escapes, the invalid edit is discarded — clear that row's error
    this.onValidationErrorsChanged.emit(false);
  }
}
