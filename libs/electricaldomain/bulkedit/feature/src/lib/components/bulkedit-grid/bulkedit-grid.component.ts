import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, input, output, ViewChild, OnInit, OnChanges, SimpleChanges, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { BulkEditColumnOptions, BulkEditGridOptions, BulkEditChangeEvent } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import {
  ContentReadyEvent,
  EditCanceledEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  FocusedCellChangedEvent,
  OptionChangedEvent,
  RowUpdatedEvent,
  RowUpdatingEvent,
  RowClickEvent,
  SavedEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';

@Component({
  selector: 'bulkedit-grid',
  imports: [CommonModule, DxDataGridModule],
  templateUrl: './bulkedit-grid.component.html',
  styleUrl: './bulkedit-grid.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true
})
export class BulkEditGridComponent {
  dataSource = input.required<any[]>();
  gridOptions = input.required<BulkEditGridOptions>();
  columns = computed<BulkEditColumnOptions[]>(() =>
    (this.gridOptions()?.columns || []).map((column) => this.withoutBlankHeaderFilter(column))
  );

  /**
   * DevExtreme's header filter shows a '(Blanks)' option for null/undefined values, 
   * but in bulk edit scenarios this can be confusing and isn't typically useful. 
   * This method wraps the column's header filter data source to filter out the '(Blanks)' option.
   * @param column The column configuration object
   * @returns A new column configuration object with the modified header filter
   */
  private withoutBlankHeaderFilter(column: BulkEditColumnOptions): BulkEditColumnOptions {
    const originalHeaderFilter = column.headerFilter;
    const originalDataSource = originalHeaderFilter?.dataSource;

    return {
      ...column,
      headerFilter: {
        ...originalHeaderFilter,
        dataSource: (options: any) => {
          if (typeof originalDataSource === 'function') {
            originalDataSource(options);
          }

          const source = options?.dataSource;
          if (!source) return;

          const previousPostProcess = source.postProcess;
          source.postProcess = (results: any[]) => {
            const processed = typeof previousPostProcess === 'function'
              ? previousPostProcess(results)
              : results;

            // Keep '(Blanks)' visible for now. Preserve old logic below for potential future reuse.
            return processed;
            // return (processed ?? []).filter(
            //   (item: any) => item?.value !== null && item?.value !== undefined && item?.text !== '(Blanks)'
            // );
          };
        },
      },
    };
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
  onContentReady = output<ContentReadyEvent>();
  onOptionChanged = output<OptionChangedEvent>();
  onFocusedCellChanged = output<FocusedCellChangedEvent>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  selectedRowKeys = signal<(string | number)[]>([]);

  get gridInstance() {
    return this.dataGrid?.instance;
  }

  get selectedRows() {
    return this.gridInstance?.getSelectedRowsData() || [];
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

  handleSelectionChanged(event: SelectionChangedEvent): void {
    this.selectedRowKeys.set(event.selectedRowKeys as (string | number)[]);
    this.gridOptions()?.onSelectionChanged?.(event);
    this.onSelectionChanged.emit(event);
    // console.log('Selected rows:', event.selectedRowsData);
  }

  handleContentReady(event: ContentReadyEvent): void {
    this.syncFilterRowHeaderFilterButtons();
    this.gridOptions()?.onContentReady?.(event);
    this.onContentReady.emit(event);
  }

  handleOptionChanged(event: OptionChangedEvent): void {
    if (event.fullName?.startsWith('columns') || event.fullName?.includes('filter')) {
      this.syncFilterRowHeaderFilterButtons();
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

  /**
   * DevExtreme's filter row doesn't natively support header filters, 
   * so we add custom buttons to the filter row cells that trigger the corresponding header filter when clicked. 
   * This method syncs those buttons with the current grid configuration and ensures they are added/removed as needed 
   * when columns or filter options change.
   */
  private syncFilterRowHeaderFilterButtons(): void {
    const gridElement = this.dataGrid?.instance?.element?.() as HTMLElement | undefined;
    if (!gridElement) return;

    const filterCells = gridElement.querySelectorAll(
      '.dx-datagrid-filter-row > td:not(.dx-command-select):not(.dx-datagrid-group-space)'
    );

    filterCells.forEach((cell) => {
      const cellElement = cell as HTMLElement;
      const ariaColIndex = cellElement.getAttribute('aria-colindex');
      if (!ariaColIndex) return;

      let trigger = cellElement.querySelector('.bulkedit-filter-header-btn') as HTMLSpanElement | null;
      if (!trigger) {
        trigger = document.createElement('span');
        trigger.className = 'dx-header-filter bulkedit-filter-header-btn';
        trigger.setAttribute('role', 'button');
        trigger.setAttribute('tabindex', '0');
        cellElement.appendChild(trigger);
      }

      const openHeaderFilter = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();

        const headerCell = gridElement.querySelector(
          `.dx-header-row > td[aria-colindex="${ariaColIndex}"]`
        ) as HTMLElement | null;
        const headerFilterButton = headerCell?.querySelector('.dx-header-filter') as HTMLElement | null;
        headerFilterButton?.dispatchEvent(
          new MouseEvent('click', { bubbles: true, cancelable: true, view: window })
        );
      };

      trigger.onclick = openHeaderFilter;
      trigger.onkeydown = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          openHeaderFilter(ev);
        }
      };
    });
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
}
