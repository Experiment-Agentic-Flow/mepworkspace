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
  private editingOptions = createEditingOptions();
  private isNewRowActiveSignal = signal(false);
  private isNewRowValidSignal = signal(false);
  private newRowHasChangesSignal = signal(false);
  readonly isNewRowActive = this.isNewRowActiveSignal.asReadonly();
  readonly isNewRowValid = this.isNewRowValidSignal.asReadonly();
  readonly newRowHasChanges = this.newRowHasChangesSignal.asReadonly();

  setEditingOptions(options: MEPEditingOptions) {
    this.editingOptions = options;
  }

  onEditCanceled(e: EditCanceledEvent) {
    if (this.isInsertOperation(e.changes)) {
      this.isNewRowActiveSignal.set(false);
    }
  }

  onEditorPreparing(e: EditorPreparingEvent) {
    if (e.parentType === 'dataRow') {
      // When the value in the editor is deleted, a null value is passed which is accepted regardless of a min value being defined.
      // This change is to make minValue = minValue and not minValue | null.
      if (this.editingOptions.enforceMinValue) {
        const defaultValueChangeHandler = e.editorOptions.onValueChanged;
        e.editorOptions.onValueChanged = (args) => {
          if (this.isNewRowActive()) {
            this.newRowHasChangesSignal.set(true);
          }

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
    this.isNewRowActiveSignal.set(true);
    this.newRowHasChangesSignal.set(false);
  }

  onRowValidating(e) {
    // Focusing the first invalid cell should be default behavior for when the new row focus is lost and a validation error exists.
    // For some reason however the cell although shown in an error state, is never focused.
    // This is re-implementing that focusing behavior behind the option that maintains the new row as the exclusive row
    if (this.isNewRowActive() && this.editingOptions.newRowHasExclusivity && e.brokenRules.length > 0) {
      e.component.editCell(e.brokenRules[0].index, e.brokenRules[0].columnIndex);
      e.component.deselectAll();
    }

    if (this.isNewRowActive()) {
      this.isNewRowValidSignal.set(e.isValid);
    }
  }

  onSaved(e: SavedEvent) {
    if (this.isInsertOperation(e.changes)) {
      this.isNewRowActiveSignal.set(false);
    }
  }

  private isInsertOperation(changes: any[]) {
    return changes.some((change) => change.type === 'insert');
  }
}
