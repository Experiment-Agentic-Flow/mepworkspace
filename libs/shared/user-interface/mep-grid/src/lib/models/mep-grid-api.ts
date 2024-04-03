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
  isNewRowActive: Signal<boolean>;
  isNewRowValid: Signal<boolean>;
  newRowHasChanges: Signal<boolean>;
  focusLastEditedCell: () => void;
}
