import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';

@Injectable()
export class AutoRenameSnapshotSelectionPanelFacade {
  isOpen$ = this.store.select(AutoRenameSelectors.getIsSnapshotSelectionPanelOpen);
  isDrawingNameSnapshotAreaSelected$ = this.store.select(AutoRenameSelectors.getIsDrawingNameSnapshotAreaSelected);
  drawingNameSnapshotImageUrl$ = this.store.select(AutoRenameSelectors.getDrawingNameSnapshotImageUrl);


  constructor(private store: Store) {}

  continueClicked() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionPanelContinueClicked());
  }

  cancelClicked() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionPanelCancelClicked());
  }

  drawingNameSnapshotAreaSelected() {
    this.store.dispatch(AutoRenameActions.drawingNameSnapshotAreaSelected());
  }

  drawingNameSnapshotEditSelectionClicked() {
    this.store.dispatch(AutoRenameActions.drawingNameSnapshotEditSelectionClicked());
  }
}
