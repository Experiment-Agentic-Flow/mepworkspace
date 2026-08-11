import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  signal,
  input,
  output,
  ViewChild,
  OnDestroy,
  computed,
  effect,
  Signal,
  inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { DxLoadPanelModule } from 'devextreme-angular/ui/load-panel';
import {
  BulkEditColumnOptions,
  BulkEditGridOptions,
  BulkEditChangeEvent,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditFilterHeaderBtnDirective } from '../directives/bulkedit-filter-header-btn.directive';
import {
  CellPreparedEvent,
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
import { CustomCpcEditorComponent } from '../custom-editors/cpc/cpc';
import { CustomDesignAllowanceEditorComponent } from '../custom-editors/design-allowance/design-allowance.component';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'bulkedit-grid',
  imports: [
    CommonModule,
    DxDataGridModule,
    DxLoadPanelModule,
    BulkEditFilterHeaderBtnDirective,
    CustomEuroClassEditorComponent,
    CustomCpcEditorComponent,
    CustomDesignAllowanceEditorComponent,
    TranslocoDirective,
  ],
  templateUrl: './bulkedit-grid.component.html',
  styleUrl: './bulkedit-grid.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class BulkEditGridComponent implements OnDestroy {
  private readonly translocoService = inject(TranslocoService);

  dataSource = input.required<any[] | DataSource>();
  gridOptions = input.required<BulkEditGridOptions>();
  columns = computed<BulkEditColumnOptions[]>(() =>
    (this.gridOptions()?.columns || []).map((column) =>
      this.withReadonlyCellStyle(this.withNormalizedHeaderFilter(column))
    )
  );

  private withReadonlyCellStyle(column: BulkEditColumnOptions): BulkEditColumnOptions {
    if (!column.disable) {
      return column;
    }

    const readonlyClass = 'readonly-column';
    const classes = (column.cssClass ?? '').split(' ').filter(Boolean);
    if (classes.includes(readonlyClass)) {
      return column;
    }

    return {
      ...column,
      cssClass: [...classes, readonlyClass].join(' '),
    };
  }

  /**
   * DevExtreme's header filter shows a '(Blanks)' option for null/undefined values,
   * but in bulk edit scenarios this can be confusing and isn't typically useful.
   * This method wraps the column's header filter data source to filter out the '(Blanks)' option.
   * @param column The column configuration object
   * @returns A new column configuration object with the modified header filter
   */
  private withNormalizedHeaderFilter(column: BulkEditColumnOptions): BulkEditColumnOptions {
    const component = this;
    const childColumns = column.columns?.map((childColumn) => this.withNormalizedHeaderFilter(childColumn));
    const originalHeaderFilter = column.headerFilter;
    const originalDataSource = originalHeaderFilter?.dataSource;
    const originalCalculateFilterExpression = column.calculateFilterExpression;
    const shouldUseDisplayValueHeaderFilter = this.shouldUseDisplayValueHeaderFilter(column);

    const needsCustomFilterExpression = shouldUseDisplayValueHeaderFilter || !!originalCalculateFilterExpression;

    return {
      ...column,
      ...(childColumns ? { columns: childColumns } : {}),
      ...(needsCustomFilterExpression
        ? {
            calculateFilterExpression: function (
              this: any,
              filterValue: any,
              selectedFilterOperation: string | null,
              target: string
            ) {
              if (target === 'headerFilter' && shouldUseDisplayValueHeaderFilter) {
                return (rowData: any) => {
                  const displayValue = component.resolveColumnDisplayValue(rowData, column);

                  if (component.isBlankValue(filterValue)) {
                    return component.isBlankValue(displayValue);
                  }

                  return String(displayValue) === String(filterValue);
                };
              }

              return originalCalculateFilterExpression?.call(this, filterValue, selectedFilterOperation, target);
            },
          }
        : {}),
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
            const processed = typeof previousPostProcess === 'function' ? previousPostProcess(results) : results;
            const normalizedItems = this.normalizeBlankHeaderFilterItems(processed ?? [], column);

            // Check if any item represents a blank value (null/undefined) and is labeled as '(Blanks)'
            const hasDescribedNullItem = normalizedItems.some(
              (item: any) => item?.value == null && !this.isBlankHeaderFilterItem(item, column)
            );

            /**
             * INTENTIONAL BEHAVIOR: '(Blanks)' option is kept visible in header filters.
             *
             * Future enhancement: If product requirements explicitly call for removing the '(Blanks)'
             * option, uncomment the filter logic below and add comprehensive test coverage.
             */

            // If there are no items representing blank values, or if the '(Blanks)' item is already properly labeled, return the original items unfiltered.
            if (!hasDescribedNullItem) {
              return normalizedItems;
            }

            // Otherwise, filter out any items that represent blank values but are not labeled as '(Blanks)' to avoid confusion in the header filter.
            return normalizedItems.filter((item: any) => !this.isBlankHeaderFilterItem(item, column));
            // return (processed ?? []).filter(
            //   (item: any) => item?.value !== null && item?.value !== undefined && item?.text !== '(Blanks)'
            // );
          };
        },
      },
    };
  }

  private shouldUseDisplayValueHeaderFilter(column: BulkEditColumnOptions): boolean {
    if (!column.dataField || column.allowHeaderFiltering === false || column.columns?.length) {
      return false;
    }

    return typeof column.calculateDisplayValue === 'function' && !column.headerFilter?.dataSource;
  }

  private buildDisplayValueHeaderFilterItems(column: BulkEditColumnOptions): Array<Record<string, string | null>> {
    const seen = new Set<string>();
    let hasBlank = false;
    const valueField = column.lookup?.valueExpr || 'value';
    const displayField = typeof column.lookup?.displayExpr === 'string' ? column.lookup.displayExpr : 'text';
    const blankLabel = this.getBlankHeaderFilterLabel();

    // Handle both plain array and DevExtreme DataSource
    const rows = this.getRawRows();

    for (const row of rows) {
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
        text: blankLabel,
        [valueField]: null,
        [displayField]: blankLabel,
      });
    }

    return items;
  }

  private getRawRows(): any[] {
    const source = this.dataSource();
    if (!source) return [];
    // If it's a plain array, use it directly
    if (Array.isArray(source)) return source;
    // If it's a DevExtreme DataSource, get the last loaded items
    return (source as any).items?.() ?? [];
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

  private getBlankHeaderFilterLabel(): string {
    return this.translocoService.translate('bulkedit.common.blanks');
  }

  private normalizeBlankHeaderFilterItems(items: any[], column: BulkEditColumnOptions): any[] {
    return items.map((item) => {
      if (!this.isBlankHeaderFilterItem(item, column)) {
        return item;
      }

      const displayField = typeof column.lookup?.displayExpr === 'string' ? column.lookup.displayExpr : 'text';
      const blankLabel = this.getBlankHeaderFilterLabel();

      return {
        ...item,
        value: null,
        text: blankLabel,
        [displayField]: blankLabel,
      };
    });
  }

  private isBlankHeaderFilterItem(item: any, column: BulkEditColumnOptions): boolean {
    if (!item || typeof item !== 'object') {
      return false;
    }

    const displayField = typeof column.lookup?.displayExpr === 'string' ? column.lookup.displayExpr : 'text';
    const itemText = String(item.text ?? item[displayField] ?? item.description ?? '').trim();

    if (!this.isBlankValue(item.value)) {
      return false;
    }

    if (this.isBlankValue(itemText)) {
      return true;
    }

    return this.isKnownBlankHeaderFilterLabel(itemText);
  }

  private isKnownBlankHeaderFilterLabel(label: string): boolean {
    const normalizedLabel = this.normalizeBlankHeaderFilterLabel(label);
    const knownBlankLabels = [this.getBlankHeaderFilterLabel(), '(Blanks)', '(Leeg)', '(Leer)', '(Leerwerte)'];

    return knownBlankLabels.some((knownLabel) => this.normalizeBlankHeaderFilterLabel(knownLabel) === normalizedLabel);
  }

  private normalizeBlankHeaderFilterLabel(label: string | null | undefined): string {
    if (!label) {
      return '';
    }

    return label.replace(/[()]/g, '').trim().toLowerCase();
  }

  onBulkValueChanged = output<BulkEditChangeEvent>();
  onBulkEditApplied = output<BulkEditChangeEvent>();
  onBulkEditCanceled = output<{ column: string; affectedKeys: (string | number)[] }>();
  onSelectionChanged = output<SelectionChangedEvent>();
  onEditingStopped = output<{ data: any; column: string }>();
  onSaved = output<SavedEvent>();
  onCellValueChanged = output<any>();
  onCellPrepared = output<CellPreparedEvent>();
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
  @ViewChild(BulkEditFilterHeaderBtnDirective, { static: false })
  private filterBtnDir?: BulkEditFilterHeaderBtnDirective;

  selectedRowKeys = signal<(string | number)[]>([]);
  locked = input<boolean>(false);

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

  handleCellPrepared(event: CellPreparedEvent): void {
    this.gridOptions()?.onCellPrepared?.(event);
    this.onCellPrepared.emit(event);
  }

  handleEditingStart(event: EditingStartEvent): void {
    this.gridOptions()?.onEditingStart?.(event);
    this.onEditingStart.emit(event);
  }

  handleEditorPreparing(event: EditorPreparingEvent): void {
    // Keep filter-row UX consistent across columns: lookup cells use search text input too.
    const preparingEvent = event as any;

    // For data row editors with spin buttons, validate on each value change
    if (event.parentType === 'dataRow' && event.editorOptions?.showSpinButtons) {
      const originalOnValueChanged = event.editorOptions.onValueChanged;
      event.editorOptions.onValueChanged = (args: any) => {
        if (originalOnValueChanged) {
          originalOnValueChanged(args);
        }

        // Only validate inline when triggered by a spin button click.
        // Manual typing is validated by handleRowValidating when editing ends.
        const isSpinButtonClick = !!args.event?.target?.closest?.('.dx-numberbox-spin-button');
        if (isSpinButtonClick) {
          this.validateSpinButtonValue(preparingEvent.dataField, preparingEvent.row?.data, args.value);
        }
      };
    }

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

    // 1. Let the parent component apply its specific configuration first
    this.gridOptions()?.onEditorPreparing?.(event);

    // 2. Apply dropdown auto-close logic after custom options are prepared
    this.configureDropdownAutoClose(event);

    // 3. Emit the final event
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
    if (this.locked()) return;

    this.selectedRowKeys.set(event.selectedRowKeys as (string | number)[]);
    this.gridOptions()?.onSelectionChanged?.(event);
    this.onSelectionChanged.emit(event);
  }

  handleContentReady(event: ContentReadyEvent): void {
    const gridElement = this.dataGrid?.instance?.element?.() as HTMLElement | undefined;
    if (gridElement) this.filterBtnDir?.sync(gridElement, this.dataGrid?.instance);

    const instance = this.dataGrid?.instance;
    if (!instance) return;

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

  private readonly _isLoading = signal(false);
  private readonly _loadingText = signal('');

  readonly isLoading: Signal<boolean> = this._isLoading.asReadonly();
  readonly loadingText: Signal<string> = this._loadingText.asReadonly();

  private readonly loadingEffect = effect(() => {
    const msg = this.loading();
    this._isLoading.set(!!msg);
    this._loadingText.set(typeof msg === 'string' ? msg : '');
  });

  private readonly _document = inject(DOCUMENT);
  private readonly _platformId = inject(PLATFORM_ID);

  readonly loadPanelPosition = {
    my: 'center' as const,
    at: 'center' as const,
    of: isPlatformBrowser(this._platformId) ? (this._document.defaultView ?? undefined) : undefined,
  };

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

  handleContextMenuPreparing(event: { target: string; items?: unknown[] }): void {
    if (event.target === 'header') {
      event.items = [];
    }
  }

  private validateSpinButtonValue(dataField: string, rowData: any, value: any): void {
    const column = this.findColumnByDataField(this.gridOptions()?.columns || [], dataField);
    if (!column?.validationRules?.length) return;

    const isValid = column.validationRules.every((rule: any) => {
      if (rule.type === 'custom' && rule.validationCallback) {
        return rule.validationCallback({ data: rowData, value, rule });
      }
      return true;
    });

    this.onValidationErrorsChanged.emit(!isValid);
  }

  private findColumnByDataField(
    columns: BulkEditColumnOptions[],
    dataField: string
  ): BulkEditColumnOptions | undefined {
    for (const col of columns) {
      if (col.dataField === dataField) return col;
      if (col.columns) {
        const found = this.findColumnByDataField(col.columns, dataField);
        if (found) return found;
      }
    }
    return undefined;
  }

  private readonly selectionRestorationEffect = effect(() => {
    if (!this.locked()) {
      const keys = this.selectedRowKeys();
      if (keys.length > 0) {
        Promise.resolve().then(() => {
          this.dataGrid?.instance?.selectRows(keys as string[], false);
        });
      }
    }
  });

  private configureDropdownAutoClose(event: EditorPreparingEvent): void {
    // Only apply this logic to data row editors that are dropdowns (dxSelectBox or dxLookup)
    if (event.parentType !== 'dataRow' || (event.editorName !== 'dxSelectBox' && event.editorName !== 'dxLookup')) {
      return;
    }

    const originalOnValueChanged = event.editorOptions?.onValueChanged;

    // Defer closing the dropdown after a value change to avoid dropping pending changes in the grid.
    event.editorOptions = {
      ...event.editorOptions,
      onValueChanged: (args: any) => {
        if (originalOnValueChanged) {
          originalOnValueChanged(args);
        }

        // Defer closing: synchronous execution inside onValueChanged can drop pending changes.
        if (args.event) {
          setTimeout(() => event.component?.closeEditCell());
        }
      },
    };
  }
}
