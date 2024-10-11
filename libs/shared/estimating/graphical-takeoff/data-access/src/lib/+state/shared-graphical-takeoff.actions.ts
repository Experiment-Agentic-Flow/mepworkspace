import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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

export const activateAutoRenameDrawingTool = createAction(
  '[SharedGraphicalTakeoff Page] Activate Auto Rename Drawing Tool'
);

export const activateAutoCountTool = createAction(
  '[SharedGraphicalTakeoff Page] Activate Auto Count Tool',
  props<{ secondarySearchArea?: SecondarySearchArea }>()
);

export const activateAutoCountMissedSymbolsTool = createAction(
  '[SharedGraphicalTakeoff Page] Activate Auto Count Missed Symbols Drawing Tool'
);

export const copy = createAction('[SharedGraphicalTakeoff Page] Copy');

export const paste = createAction('[SharedGraphicalTakeoff Page] Paste');

export const undoInRun = createAction('[SharedGraphicalTakeoff Page] Undo In Run');

export const cancelRun = createAction('[SharedGraphicalTakeoff Page] Cancel Run', props<{ isExternal: boolean }>());

export const resetActiveTool = createAction('[SharedGraphicalTakeoff Page] Reset Active Tool');

export const changeCanvasMode = createAction(
  '[SharedGraphicalTakeoff Page] Change Canvas Mode',
  props<{ mode: MODES }>()
);

export const setPendingCalibration = createAction(
  '[SharedGraphicalTakeoff] Set Pending Calibration',
  props<{ calibration: PendingCalibration }>()
);

export const disableTakeoffEditing = createAction(
  '[SharedGraphicalTakeoff] Disable Takeoff Editing',
  props<{ disable: boolean }>()
);

export const setPolarMode = createAction('[SharedGraphicalTakeoff] Set Polar Mode', props<{ isActive: boolean }>());

export const toggleIsInitializedCanvasManager = createAction('[SharedGraphicalTakeoff] Toggle Is Initialized Canvas Manager', props<{ initialize: boolean }>());

export const toggleIsCanvasViewportSet = createAction('[SharedGraphicalTakeoff] Toggle Is Canvas Viewport Set', props<{ isSet: boolean }>());

export const toggleIsCrossHairEnabled = createAction('[SharedGraphicalTakeoff] Toggle Is Cross Hair Enabled', props<{ isEnabled: boolean }>());

export const openLayerSelector = createAction('[SharedGraphicalTakeoff Page] Open Layer Selector');

export const openStyleSelector = createAction('[SharedGraphicalTakeoff Page] Open Style Selector');

export const activateAddToRunTool = createAction('[SharedGraphicalTakeoff Page] Activate Add To Run Tool');

export const uncountAnnotation = createAction('[SharedGraphicalTakeoff Page] Uncount Annotation');

export const disconnect = createAction('[SharedGraphicalTakeoff Page] Disconnect');

export const togglePolarOverride = createAction('[SharedGraphicalTakeoff Page] Toggle Polar Override');

export const toggleAddersAndElevations = createAction('[SharedGraphicalTakeoff Page] Toggle Adders And Elevations');

export const setLoadedDrawing = createAction(
  '[SharedGraphicalTakeoff Page] Set Active Drawing',
  props<{ drawing: Drawing }>()
);
export const setDpi = createAction('[SharedGraphicalTakeoff Page] Set Dpi', props<{ dpi: number }>());
