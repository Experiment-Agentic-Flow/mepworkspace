import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';

@Injectable({ providedIn: 'root' })
export class AutoRenameFacade {
  snapshotAreaSelected$ = this.actions$.pipe(
    ofType(AutoRenameActions.drawingNameSnapshotAreaSelected, AutoRenameActions.drawingNameSnapshotEditSelectionClicked)
  );
  autoRenameCancelled$ = this.actions$.pipe(
    ofType(AutoRenameActions.autoRenameContainerDestroyed, AutoRenameActions.snapshotSelectionPanelCancelClicked)
  );

  constructor(private store: Store, private actions$: Actions) {}

  autoRenameStarted(activeDrawingImage: DrawingImage) {
    this.store.dispatch(AutoRenameActions.autoRenameStarted({ activeDrawingImage }));
  }

  snapshotTaken(coordinates: PatternSearchArea) {
    this.store.dispatch(AutoRenameActions.snapshotTaken({ coordinates }));
  }

  snapshotSelectionCancelled() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionCancelled());
  }
}
