import { Injectable, signal } from '@angular/core';
import { MEPEditingOptions, createEditingOptions } from '../components/mep-grid/options/editing-options';

/**
 * The `MepGridRowEditingService` handles row editing customizations (defined within MEPEditingOptions) and exposes
 * editing state in a reactive manner
 * 
 * This classes responsbility should be kept limited as changes to the dxGrid api risks breaking changes
 */
@Injectable()
export class MepGridRowEditingService {
  editingOptions = createEditingOptions();
  private newRowActiveSignal = signal(false);
  readonly isNewRowActive = this.newRowActiveSignal.asReadonly();
  
  setEditingOptions(options: MEPEditingOptions) {
    this.editingOptions = options;
  }

  onEditCanceled(e) {
    if (this.isInsertOperation(e.changes)) {
      this.newRowActiveSignal.set(false);
    }
  }

  onFocusedCellChanging(e) {
    if (e.rows[e.newRowIndex].isNewRow && this.editingOptions.newRowHasExclusiveSelection) {
      e.component.deselectAll();
    }
  }

  onNewRowInitialized(e) {
    this.newRowActiveSignal.set(true);
  }

  onRowValidating(e: any) {
    // Focusing the first invalid cell should be default behavior for when the new row focus 
    // is lost and a validation error exists. For some reason however the cell although shown in an error state, is never focused.
    // This is re-implementing that focusing behavior behind a specific option that maintains the new row as the exclusive row
    if (this.editingOptions.newRowHasExclusiveSelection && e.brokenRules.length > 0)
    {
      e.component.editCell(e.brokenRules[0].index, e.brokenRules[0].columnIndex);
      e.component.deselectAll();
    }
  }

  onSaved(e) {
    if (this.isInsertOperation(e.changes)) {
      this.newRowActiveSignal.set(false);
    }
  }

  private isInsertOperation(changes: any[]) {
    return changes.some((change) => change.type === 'insert');
  }
}
