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
  columns = computed<BulkEditColumnOptions[]>(() => this.gridOptions()?.columns || []);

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
    this.gridOptions()?.onContentReady?.(event);
    this.onContentReady.emit(event);
  }

  handleOptionChanged(event: OptionChangedEvent): void {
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
}
