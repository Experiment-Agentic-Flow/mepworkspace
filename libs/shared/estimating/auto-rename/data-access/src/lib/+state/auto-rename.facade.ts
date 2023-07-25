import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';

@Injectable({ providedIn: 'root' })
export class AutoRenameFacade {
  autoRenameCancelled$ = this.actions$.pipe(
    ofType(AutoRenameActions.autoRenameContainerDestroyed, AutoRenameActions.snapshotSelectionPanelCancelClicked)
  );
  autoRenameCompleted$ = this.actions$.pipe(ofType(AutoRenameActions.renameDrawingsSuccess));
  snapshotAreaSelected$ = this.actions$.pipe(
    ofType(
      AutoRenameActions.drawingNameSnapshotAreaSelected,
      AutoRenameActions.drawingNameSnapshotEditSelectionClicked,
      AutoRenameActions.sheetNumberSnapshotAreaSelected,
      AutoRenameActions.sheetNumberSnapshotEditSelectionClicked
    )
  );
  snapshotSelectionCancelled$ = this.actions$.pipe(ofType(AutoRenameActions.snapshotSelectionSnackbarCancelClicked));

  constructor(private store: Store, private actions$: Actions) {}

  autoRenameCancelled() {
    this.store.dispatch(AutoRenameActions.autoRenameCancelled());
  }

  autoRenameStarted(activeDrawingImage: DrawingImage) {
    this.store.dispatch(AutoRenameActions.autoRenameStarted({ activeDrawingImage }));
  }

  snapshotTaken(coordinates: PatternSearchArea) {
    this.store.dispatch(AutoRenameActions.snapshotTaken({ coordinates }));
  }
}
