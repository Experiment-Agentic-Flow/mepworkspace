import { Drawing, Legend } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableMergeSplitAnnotations$: Observable<boolean>;

  abstract enableManualCountTool$: Observable<boolean>;

  abstract enableLengthTool$: Observable<boolean>;

  abstract enableAutoCountTool$: Observable<boolean>;

  abstract enableAutomateTakeoffTool$: Observable<boolean>;

  abstract enableAreaTool$: Observable<boolean>;

  abstract enableLegend$: Observable<boolean>;

  abstract enableAddersElevation$: Observable<boolean>;

  abstract enableMultiPageRuns$: Observable<boolean>;

  abstract canvasSettings$: Observable<CanvasSettings>;

  abstract selectedDrawing$: Observable<Drawing>;
  abstract enableDebugTool$: Observable<boolean>;
  abstract featureMeasurementSummary$: Observable<boolean>;

  abstract saveLegend(drawingId: string, legend: Legend): void;
  abstract selectNextDrawing(): void;
  abstract selectPreviousDrawing(): void;
  abstract selectPreviouslySelectedDrawing(): void;
  abstract selectNextSelectedDrawing(): void;
  abstract linkAnnotationGroup(groupId: string, takeoffId: string): void;
}
