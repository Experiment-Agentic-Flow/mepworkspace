import { Injectable, signal } from '@angular/core';
import { MEPEditingOptions, createEditingOptions } from '../components/mep-grid/options/editing-options';
import {
  EditCanceledEvent,
  EditorPreparingEvent,
  FocusedCellChangingEvent,
  InitNewRowEvent,
  SavedEvent,
} from 'devextreme/ui/data_grid';

/**
 * The `MepGridRowEditingService` handles row editing customizations (defined within MEPEditingOptions) and exposes
 * editing state in a reactive manner
 *
 * This classes responsbility should be kept limited as changes to the dxGrid api risks breaking changes
 */
@Injectable()
export class MepGridRowEditingService {
  editingOptions = createEditingOptions();
  _isNewRowActive = signal(false);
  _readonlyIsNewRowActive = this._isNewRowActive.asReadonly();

  get isNewRowActive() {
    return this._readonlyIsNewRowActive;
  }

  setEditingOptions(options: MEPEditingOptions) {
    this.editingOptions = options;
  }

  onEditCanceled(e: EditCanceledEvent) {
    if (this.isInsertOperation(e.changes)) {
      this._isNewRowActive.set(false);
    }
  }

  onEditorPreparing(e: EditorPreparingEvent) {
    if (e.parentType === 'dataRow') {
      // When the value in the editor is deleted, a null value is passed which is accepted regardless of a min value being defined.
      // This change is to make minValue = minValue and not minValue | null.
      if (this.editingOptions.enforceMinValue) {
        const defaultValueChangeHandler = e.editorOptions.onValueChanged;
        e.editorOptions.onValueChanged = function (args) {
          const minValue = e.editorOptions?.min;
          if (args.value === null && minValue) {
            args.value = minValue;
          }
          defaultValueChangeHandler(args);
        };
      }
    }
  }

  onFocusedCellChanging(e: FocusedCellChangingEvent) {
    if (e.rows[e.newRowIndex].isNewRow && this.editingOptions.newRowHasExclusivity) {
      e.component.deselectAll();
    }
  }

  onNewRowInitialized(e: InitNewRowEvent) {
    this._isNewRowActive.set(true);
  }

  onRowValidating(e) {
    // Focusing the first invalid cell should be default behavior for when the new row focus is lost and a validation error exists.
    // For some reason however the cell although shown in an error state, is never focused.
    // This is re-implementing that focusing behavior behind the option that maintains the new row as the exclusive row
    if (this.editingOptions.newRowHasExclusivity && e.brokenRules.length > 0) {
      e.component.editCell(e.brokenRules[0].index, e.brokenRules[0].columnIndex);
      e.component.deselectAll();
    }
  }

  onSaved(e: SavedEvent) {
    if (this.isInsertOperation(e.changes)) {
      this._isNewRowActive.set(false);
    }
  }

  private isInsertOperation(changes: any[]) {
    return changes.some((change) => change.type === 'insert');
  }
}
