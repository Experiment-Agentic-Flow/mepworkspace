import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Observable } from 'rxjs';
import * as AutoRenameActions from '../+state/auto-rename.actions';
import { Actions, ofType } from '@ngrx/effects';
import * as AutoRenameSelectors from '../+state/auto-rename.selectors';

/**
 * `AutoRenameApiService`
 * Implements the AutoRenameApi interface that provides access to AutoRename related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AutoRenameApi. It is not intended to be used directly.
 * Consumers should instead inject the AutoRenameApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class AutoRenameApiService implements AutoRenameApi {
  
  isAutoRenameSnapshotPanelOpen$: Observable<boolean>;
  autoRenameCancelled$: Observable<void>;
  autoRenameCompleted$: Observable<void>;
  snapshotSelectionStarted$: Observable<void>;
  snapshotSelectionCancelled$: Observable<void>;

  startAutoRename(activeDrawingImage: DrawingImage): void {
    this.store.dispatch(AutoRenameActions.autoRenameStarted({ activeDrawingImage }));
  }

  cancelAutoRename(): void {
    this.store.dispatch(AutoRenameActions.autoRenameCancelled());
  }

  snapshotTaken(coordinates: PatternSearchArea): void {
    this.store.dispatch(AutoRenameActions.snapshotTaken({ coordinates }));
  }

  constructor(private store: Store, private actions$: Actions) {
    this.isAutoRenameSnapshotPanelOpen$ = this.store.select(AutoRenameSelectors.getIsSnapshotSelectionPanelOpen);

    // The event streams below are being used as a mechanism to propagate feature level events without having to go through the component heirachy
    // For example when the "cancel" button is clicked in the panel we would need to propagate that event up to the container expose via an output.
    //
    // We could however declare a slice of state e.g. "autoRenameStatus" that would hold values such as: "started", "awaitingSnapshot", "completed" etc.
    // The consumer would subscribe to this status and react accordngly just as it does to the individual event streams. The main difference being the consumer
    // would need some additional filtering for specific statuses.
    this.autoRenameCancelled$ = this.actions$.pipe(
      ofType(AutoRenameActions.autoRenameContainerDestroyed, AutoRenameActions.snapshotSelectionPanelCancelClicked)
    );
    this.autoRenameCompleted$ = this.actions$.pipe(ofType(AutoRenameActions.renameDrawingsSuccess));
    this.snapshotSelectionStarted$ = this.actions$.pipe(
      ofType(
        AutoRenameActions.autoRenameStarted,
        AutoRenameActions.drawingNameSnapshotAreaSelected,
        AutoRenameActions.drawingNameSnapshotEditSelectionClicked,
        AutoRenameActions.sheetNumberSnapshotAreaSelected,
        AutoRenameActions.sheetNumberSnapshotEditSelectionClicked
      )
    );
    this.snapshotSelectionCancelled$ = this.actions$.pipe(
      ofType(AutoRenameActions.snapshotSelectionSnackbarCancelClicked)
    );
  }
}
