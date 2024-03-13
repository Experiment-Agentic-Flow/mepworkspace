import { Observable } from 'rxjs';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

/**
 * `AutoRenameApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AutoRenameApi {
  
  abstract isAutoRenameSnapshotPanelOpen$: Observable<any | undefined>;

  abstract autoRenameCancelled$:Observable<void>;

  abstract autoRenameCompleted$: Observable<void>;

  abstract snapshotSelectionStarted$: Observable<void>

  abstract snapshotSelectionCancelled$: Observable<void>

  abstract startAutoRename(activeDrawingImage: DrawingImage): void;

  abstract cancelAutoRename(): void;

  abstract snapshotTaken(coordinates: PatternSearchArea): void;
}