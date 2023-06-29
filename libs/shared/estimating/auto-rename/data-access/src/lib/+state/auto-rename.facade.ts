import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({providedIn: 'root'})
export class AutoRenameFacade {
  snapshotAreaSelected$ = this.actions$.pipe(
    ofType(AutoRenameActions.drawingNameSnapshotAreaSelected, AutoRenameActions.drawingNameSnapshotEditSelectionClicked)
  );
  snapshotSelectionCancelled$ = this.actions$.pipe(ofType(AutoRenameActions.snapshotSelectionPanelCancelClicked));

  constructor(private store: Store, private actions$: Actions) {}

  autoRenameStarted(drawingImageUrl: string) {
    this.store.dispatch(AutoRenameActions.autoRenameStarted({ drawingImageUrl }));
  }

  snapshotTaken(coordinates: PatternSearchArea) {
    this.store.dispatch(AutoRenameActions.snapshotTaken({ coordinates }));
  }

  snapshotSelectionCancelled() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionCancelled());
  }
}
