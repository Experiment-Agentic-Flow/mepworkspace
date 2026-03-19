import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import * as BulkEditSelectors from './bulkedit.selectors';
import { DisplayableViewCable, ViewCablePatch } from './bulkedit.models';
import { ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';

@Injectable()
export class BulkEditFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(BulkEditSelectors.selectBulkEditLoaded));
  allBulkEdit$ = this.store.pipe(select(BulkEditSelectors.selectAllBulkEdit));
  selectedBulkEdit$ = this.store.pipe(select(BulkEditSelectors.selectEntity));

  // Bulk cables
  bulkCablesSignal = this.store.selectSignal(BulkEditSelectors.selectBulkCables);
  bulkCablesLoadedSignal = this.store.selectSignal(BulkEditSelectors.selectBulkCablesLoaded);

  // Row options
  rowOptionsSignal = this.store.selectSignal(BulkEditSelectors.selectRowOptions);

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(BulkEditActions.initBulkEdit());
  }

  getBulkCables(projectId: string) {
    this.store.dispatch(BulkEditActions.getBulkCables({ projectId }));
  }

  /**
   * Request cable options for a specific row using its current state.
   * The stateHash ensures we only call the API when the row state actually changed.
   */
  getRowCableOptionsWithCurrentState(projectId: string, cableId: string, stateHash: string, currentState: ViewCable) {
    this.store.dispatch(BulkEditActions.getRowCableOptionsWithCurrentState({ projectId, cableId, stateHash, currentState }));
  }

  getRowOptionsForCable(cableId: string) {
    return this.store.selectSignal(BulkEditSelectors.selectRowOptionsForCable(cableId));
  }

  /**
   * Updates a single cable row in the NgRx state after a cell edit.
   */
  updateBulkCableRow(cableId: string, changes: Partial<DisplayableViewCable>): void {
    this.store.dispatch(BulkEditActions.updateBulkCableRow({ cableId, changes }));
  }

  /**
   * Invalidates cached row options so the next dropdown open triggers a fresh API call.
   */
  invalidateRowOptions(cableId: string): void {
    this.store.dispatch(BulkEditActions.invalidateRowOptions({ cableId }));
  }

  /**
   * Sends a batch-update PATCH for the given cables with the specified patch.
   * @param cables The pre-edit ViewCable bodies (before the user's change).
   */
  batchUpdateCables(projectId: string, cables: ViewCable[], patch: ViewCablePatch): void {
    this.store.dispatch(BulkEditActions.batchUpdateCables({ projectId, cables, patch }));
  }
}
