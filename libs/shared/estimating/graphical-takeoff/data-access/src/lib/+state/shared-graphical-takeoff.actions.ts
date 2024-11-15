import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CountTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CancelRunData, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasTool, MODES, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createAction, props } from '@ngrx/store';
import { PendingCalibration } from './shared-graphical-takeoff.reducer';

export const initSharedGraphicalTakeoff = createAction('[SharedGraphicalTakeoff Page] Init');

export const migrateCompanyStyles = createAction(
  '[SharedGraphicalTakeoff Page] Migrate Company Styles',
  props<{ jobId: string; industry: DiscriminatorIndustry }>()
);

export const migrateCompanyStylesSuccess = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles Success');

export const migrateCompanyStylesFailure = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles Failure');

export const restoreAnnotationGroupInCanvas = createAction(
  '[SharedGraphicalTakeoff Page] Restore Annotation Group In Canvas',
  props<{ groupId: string }>()
);

export const toggleAddImageNoProjectPopup = createAction(
  '[SharedGraphicalTakeoff Page] Toggle Add Image No Project Popup',
  (showAddImageNoProjectPopup: boolean) => ({ showAddImageNoProjectPopup })
);

// select Annotations By Takeoff Ids action
export const selectAnnotationsByTakeoffIds = createAction(
  '[SharedGraphicalTakeoff Page] Select Annotations By Takeoff Ids',
  props<{ takeoffIds: string[]; isExternal?: boolean }>()
);

// select Annotations By Group Ids action
export const selectAnnotationsByGroupIds = createAction(
  '[SharedGraphicalTakeoff Page] Select Annotations By Group Ids',
  props<{ groupIds: string[]; isExternal?: boolean }>()
);

export const drawSearchResults = createAction(
  '[SharedGraphicalTakeoff Page] Draw Search Results',
  props<{ resultsToDraw: ResultsToDraw }>()
);

export const getExistingCounts = createAction(
  '[SharedGraphicalTakeoff Page] Get Existing Counts',
  props<{ countableAnnotations: CountTakeoffAnnotation[] }>()
);
export const getExistingCountsResults = createAction(
  '[SharedGraphicalTakeoff Page] Successfully Calculated Existing Counts',
  props<{ counts: Count[] }>()
);

export const copy = createAction('[SharedGraphicalTakeoff Page] Copy');

export const paste = createAction('[SharedGraphicalTakeoff Page] Paste');

export const undoInRun = createAction('[SharedGraphicalTakeoff Page] Undo In Run');

export const cancelRun = createAction('[SharedGraphicalTakeoff Page] Cancel Run', props<{ isExternal: boolean }>());

export const cancelRunSuccess = createAction(
  '[SharedGraphicalTakeoff Page] Cancel Run Success',
  props<CancelRunData>()
);

export const setCanvasTool = createAction(
  '[SharedGraphicalTakeoff Page] Set Canvas Tool',
  props<{ canvasTool: CanvasTool }>()
);

export const setTakeoffInProgress = createAction(
  '[SharedGraphicalTakeoff Page] Set Takeoff In Progress',
  props<{ takeoffInProgress: TakeoffInProgress }>()
);

export const clearTakeoffInProgress = createAction('[SharedGraphicalTakeoff Page] Clear Takeoff In Progress');

export const setMultiPageRunInfo = createAction(
  '[SharedGraphicalTakeoff Page] Set Multi Page Run Info',
  props<{ multiPageRunInfo: MultiPageRunInfo }>()
);

export const clearMultiPageRunInfo = createAction('[SharedGraphicalTakeoff Page] Clear Multi Page Run Info');

export const resetActiveTool = createAction('[SharedGraphicalTakeoff Page] Reset Canvas Tool');

export const changeCanvasMode = createAction(
  '[SharedGraphicalTakeoff Page] Change Canvas Mode',
  props<{ mode: MODES }>()
);

export const setElevationValue = createAction(
  '[SharedGraphicalTakeoff] Set Elevation Value',
  props<{ elevationValue: number }>()
);

export const setPendingCalibration = createAction(
  '[SharedGraphicalTakeoff] Set Pending Calibration',
  props<{ calibration: PendingCalibration }>()
);

export const setPointText = createAction('[SharedGraphicalTakeoff] Set Point Text', props<{ isActive: boolean }>());

export const showAnnotations = createAction('[SharedGraphicalTakeoff] Show Annotations');

export const hideAnnotations = createAction('[SharedGraphicalTakeoff] Hide Annotations');

export const enableTakeoffEditing = createAction('[SharedGraphicalTakeoff] Enable Takeoff Editing');

export const disableTakeoffEditing = createAction('[SharedGraphicalTakeoff] Disable Takeoff Editing');

export const setPolarMode = createAction('[SharedGraphicalTakeoff] Set Polar Mode', props<{ isActive: boolean }>());

export const toggleIsInitializedCanvasManager = createAction(
  '[SharedGraphicalTakeoff] Toggle Is Initialized Canvas Manager',
  props<{ initialize: boolean }>()
);

export const toggleIsCanvasViewportSet = createAction(
  '[SharedGraphicalTakeoff] Toggle Is Canvas Viewport Set',
  props<{ isSet: boolean }>()
);

export const toggleIsCrossHairEnabled = createAction(
  '[SharedGraphicalTakeoff] Toggle Is Cross Hair Enabled',
  props<{ isEnabled: boolean }>()
);

export const openLayerSelector = createAction('[SharedGraphicalTakeoff Page] Open Layer Selector');

export const openStyleSelector = createAction('[SharedGraphicalTakeoff Page] Open Style Selector');

export const uncountAnnotation = createAction('[SharedGraphicalTakeoff Page] Uncount Annotation');

export const disconnect = createAction('[SharedGraphicalTakeoff Page] Disconnect');

export const togglePolarOverride = createAction('[SharedGraphicalTakeoff Page] Toggle Polar Override');

export const toggleAddersAndElevations = createAction('[SharedGraphicalTakeoff Page] Toggle Adders And Elevations');

export const setLoadedDrawing = createAction(
  '[SharedGraphicalTakeoff Page] Set Active Drawing',
  props<{ drawing: Drawing }>()
);

export const annotationsLoaded = createAction(
  '[SharedGraphicalTakeoff Page] Annotations Loaded',
  props<{ annotations: UngroupedAnnotation[] }>()
);

export const setDpi = createAction('[SharedGraphicalTakeoff Page] Set Dpi', props<{ dpi: number }>());

export const toggleLegend = createAction('[SharedGraphicalTakeoff Page] Toggle Legend');

export const setMergeMode = createAction(
  '[SharedGraphicalTakeoff Page] Set Merge Mode',
  props<{ isMerged: boolean }>()
);

export const setSplitMode = createAction('[SharedGraphicalTakeoff Page] Set Split Mode', props<{ isSplit: boolean }>());
