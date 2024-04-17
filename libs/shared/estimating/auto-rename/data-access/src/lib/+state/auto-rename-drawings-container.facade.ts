import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';

@Injectable({
  providedIn: 'root',
})
export class AutoRenameDrawingsContainerFacade {
  activeSnapshotMode$ = this.store.select(AutoRenameSelectors.getActiveSnapshotMode);
  isDrawingsSelectionPopupOpen$ = this.store.select(AutoRenameSelectors.getIsDrawingsSelectionPopupOpen);

  constructor(private store: Store) {}

  destroyed() {
    this.store.dispatch(AutoRenameActions.autoRenameContainerDestroyed());
  }

  snapshotSelectionSnackbarCancelClicked() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionSnackbarCancelClicked());
  }
}
