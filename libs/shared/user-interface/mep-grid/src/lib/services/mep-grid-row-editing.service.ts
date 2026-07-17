import { Injectable, signal } from '@angular/core';
import {
  EditCanceledEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  FocusedCellChangingEvent,
  InitNewRowEvent,
  SavedEvent,
} from 'devextreme/ui/data_grid';
import { DxDataGridComponent } from 'devextreme-angular';
import { MEPEditingOptions, createEditingOptions } from '../components/mep-grid/options/editing-options';

/**
 * The `MepGridRowEditingService` handles row editing customizations (defined within MEPEditingOptions) and exposes
 * editing state in a reactive manner
 *
 * This classes responsibility should be kept limited as changes to the dxGrid api risks breaking changes
 */
@Injectable()
export class MepGridRowEditingService {
  private editingOptions = createEditingOptions();
  private isNewRowActiveSignal = signal(false);
  private isRowValidSignal = signal(false);
  private isRowDirtySignal = signal(false);
  private isRowEditingSignal = signal(false);
  private editingRowKeySignal = signal(null);

  readonly isNewRowActive = this.isNewRowActiveSignal.asReadonly();
  readonly isRowValid = this.isRowValidSignal.asReadonly();
  readonly isRowDirty = this.isRowDirtySignal.asReadonly();
  readonly isRowEditing = this.isRowEditingSignal.asReadonly();

  setEditingOptions(options: MEPEditingOptions) {
    this.editingOptions = options;
  }

  focusLastEditedCell(dxGrid: DxDataGridComponent) {
    const columnIndex = dxGrid.focusedColumnIndex;
    const rowIndex = dxGrid.focusedRowIndex;
    dxGrid.instance.editCell(rowIndex, columnIndex);
    const lastFocusedCell = dxGrid.instance.getCellElement(rowIndex, columnIndex);
    dxGrid.instance.focus(lastFocusedCell);
  }

  onEditCanceled(e: EditCanceledEvent) {
    if (this.isInsertOperation(e.changes)) {
      this.isNewRowActiveSignal.set(false);
    }
    this.isRowEditingSignal.set(false);
    this.isRowDirtySignal.set(false);
    this.editingRowKeySignal.set(null);
  }

  onCellPrepared(e) {
    if (this.isRowEditing() && this.editingRowKeySignal() === e.key && (!e.row || !e.row.isEditing)) {
      this.editingRowKeySignal.set(undefined);
      this.isRowEditingSignal.set(false);
      this.isRowDirtySignal.set(false);
    }
  }

  onEditingStart(e: EditingStartEvent) {
    this.editingRowKeySignal.set(e.key);
    this.isRowEditingSignal.set(true);
  }

  onEditorPreparing(e: EditorPreparingEvent) {
    if (e.parentType === 'dataRow' && e.dataField) {
      // only apply to data rows with a dataField i.e. not filtering / selection editors
      const defaultKeyDownHandler = e.editorOptions.onKeyDown;
      e.editorOptions.onKeyDown = (e) => {
        this.isRowDirtySignal.set(true);
        defaultKeyDownHandler?.(e);
      };

      const defaultValueChangeHandler = e.editorOptions.onValueChanged;
      e.editorOptions.onValueChanged = (args) => {
        // When the value in the editor is deleted, a null value is passed which is accepted regardless of a min value being defined.
        // This change is to make minValue = minValue and not minValue | null.
        if (this.editingOptions.enforceMinValue) {
          const minValue = e.editorOptions?.min;
          if (args.value === null && minValue != null && minValue !== undefined) {
            args.value = minValue;
          }
        }

        if (this.editingOptions.trimValues) {
          if (args.value && Array.isArray(args.value)) {
            args.value = args.value.map((val) => (val as string).trim());
          } else if (typeof args.value === 'string' || args.value instanceof String) {
            args.value = (args.value as string).trim();
          }
        }

        defaultValueChangeHandler(args);
      };
    }
  }

  onFocusedCellChanging(e: FocusedCellChangingEvent) {
    if (e.rows[e.newRowIndex]?.isNewRow && this.editingOptions.newRowHasExclusivity) {
      e.component.deselectAll();
    }
  }

  onNewRowInitialized(e: InitNewRowEvent) {
    this.isNewRowActiveSignal.set(true);
    this.isRowDirtySignal.set(false);
  }

  onRowValidating(e) {
    // Focusing the first invalid cell should be default behavior for when the new row focus is lost and a validation error exists.
    // For some reason however the cell although shown in an error state, is never focused.
    // This is re-implementing that focusing behavior behind the option that maintains the new row as the exclusive row
    if (this.isNewRowActive() && this.editingOptions.newRowHasExclusivity && e.brokenRules.length > 0) {
      e.component.editCell(e.brokenRules[0].index, e.brokenRules[0].columnIndex);
      e.component.deselectAll();
    }
    this.isRowValidSignal.set(e.isValid);
  }

  onSaved(e: SavedEvent) {
    if (this.isInsertOperation(e.changes)) {
      this.isNewRowActiveSignal.set(false);
    }
    this.isRowDirtySignal.set(false);
    this.isRowEditingSignal.set(false);
    this.editingRowKeySignal.set(null);
  }

  private isInsertOperation(changes: any[]) {
    return changes.some((change) => change.type === 'insert');
  }
}
