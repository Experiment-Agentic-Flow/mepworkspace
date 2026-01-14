import { Signal } from '@angular/core';

/**
 * The `MepGridApi` provides grid state / operations for the dxGrid that it wraps.
 *
 * The intention is to keep this a minimal interface that provides useful state or operations in order to reduce
 * the burden on consumers having to re-implement this desired behavior being exposed
 *
 * It should not expose any dx specific state or operations that can already be accessed readily via the dxGrid property directly on mep-grid.
 */
export interface MepGridApi {
  /**
   * Flag to indicate whether the new row is active or not
   */
  isNewRowActive: Signal<boolean>;

  /**
   * Flag representing the validity status of the editing row
   */
  isRowValid: Signal<boolean>;

  /**
   * Flag to indicate whether the editing row has unsaved changes
   *
   * Note: value is not available where custom edit templates are being used
   */
  isRowDirty: Signal<boolean>;

  /**
   * Flag to indicate whether the row is currently being edited
   */
  isRowEditing: Signal<boolean>;

  /**
   * Flag to indicate whether grouping is currently applied on the grid
   */
  isGroupingApplied: Signal<boolean>;

  /**
   * Focuses the last cell that has been edited
   */
  focusLastEditedCell: () => void;

  /**
   * Exits row reordering if active
   */
  deactivateReordering: () => void;
}
