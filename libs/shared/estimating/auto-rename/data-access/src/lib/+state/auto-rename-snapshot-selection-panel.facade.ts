import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';

@Injectable()
export class AutoRenameSnapshotSelectionPanelFacade {
  drawingNameSnapshotImageUrl$ = this.store.select(AutoRenameSelectors.getDrawingNameSnapshotImageUrl);
  isDrawingNameSnapshotAreaSelected$ = this.store.select(AutoRenameSelectors.getIsDrawingNameSnapshotAreaSelected);
  isOpen$ = this.store.select(AutoRenameSelectors.getIsSnapshotSelectionPanelOpen);
  isSheetNumberSnapshotAreaSelected$ = this.store.select(AutoRenameSelectors.getIsSheetNumberSnapshotAreaSelected);
  sheetNumberSnapshotImageUrl$ = this.store.select(AutoRenameSelectors.getSheetNumberSnapshotImageUrl);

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

  sheetNumberSnapshotAreaSelected() {
    this.store.dispatch(AutoRenameActions.sheetNumberSnapshotAreaSelected());
  }

  sheetNumberSnapshotEditSelectionClicked() {
    this.store.dispatch(AutoRenameActions.sheetNumberSnapshotEditSelectionClicked());
  }
}
