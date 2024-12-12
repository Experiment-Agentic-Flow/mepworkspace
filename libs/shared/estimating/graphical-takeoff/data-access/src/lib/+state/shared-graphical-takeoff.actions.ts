import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CountTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CancelRunData,
  TakeoffInProgress,
  WorkspaceToCreate,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  DrawingViewport,
  MODES,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PendingCalibration } from './shared-graphical-takeoff.reducer';

export const SHARED_GRAPHICAL_TAKEOFF_ACTIONS_SOURCE = 'SharedGraphicalTakeoff Page';

export const SharedGraphicalTakeoffActions = createActionGroup({
  source: SHARED_GRAPHICAL_TAKEOFF_ACTIONS_SOURCE,
  events: {
    Init: emptyProps(),
    'Migrate Company Styles': props<{ jobId: string; industry: DiscriminatorIndustry }>(),
    'Migrate Company Styles Success': emptyProps(),
    'Migrate Company Styles Failure': emptyProps(),
    'Restore Annotation Group In Canvas': props<{ groupId: string }>(),
    'Toggle Add Image No Project Popup': (showAddImageNoProjectPopup: boolean) => ({ showAddImageNoProjectPopup }),
    'Select Annotations By Takeoff Ids': props<{ takeoffIds: string[]; isExternal?: boolean }>(),
    'Select Annotations By Group Ids': props<{ groupIds: string[]; isExternal?: boolean }>(),
    'Draw Search Results': props<{ resultsToDraw: ResultsToDraw }>(),
    'Get Existing Counts': props<{ countableAnnotations: CountTakeoffAnnotation[] }>(),
    'Successfully Calculated Existing Counts': props<{ counts: Count[] }>(),
    Copy: emptyProps(),
    Paste: emptyProps(),
    'Undo In Run': emptyProps(),
    'Cancel Run': props<{ isExternal: boolean }>(),
    'Cancel Run Success': props<CancelRunData>(),
    'Set Canvas Tool': props<{ canvasTool: CanvasTool }>(),
    'Set Takeoff In Progress': props<{ takeoffInProgress: TakeoffInProgress }>(),
    'Clear Takeoff In Progress': emptyProps(),
    'Set Multi Page Run Info': props<{ multiPageRunInfo: MultiPageRunInfo }>(),
    'Clear Multi Page Run Info': emptyProps(),
    'Reset Canvas Tool': emptyProps(),
    'Change Canvas Mode': props<{ mode: MODES }>(),
    'Set Elevation Value': props<{ elevationValue: number }>(),
    'Set Pending Calibration': props<{ calibration: PendingCalibration }>(),
    'Set Point Text': props<{ isActive: boolean }>(),
    'Toggle Annotations': emptyProps(),
    'Enable Takeoff Editing': emptyProps(),
    'Disable Takeoff Editing': emptyProps(),
    'Set Polar Mode': props<{ isActive: boolean }>(),
    'Toggle Is Initialized Canvas Manager': props<{ initialize: boolean }>(),
    'Toggle Is Canvas Viewport Set': props<{ isSet: boolean }>(),
    'Toggle Is Cross Hair Enabled': props<{ isEnabled: boolean }>(),
    'Open Layer Selector': emptyProps(),
    'Open Style Selector': emptyProps(),
    'Uncount Annotation': emptyProps(),
    Disconnect: emptyProps(),
    'Toggle Polar Override': emptyProps(),
    'Toggle Adders And Elevations': emptyProps(),
    'Set Loaded Drawing': props<{ drawing: Drawing }>(),
    'Annotations Loaded': props<{ annotations: UngroupedAnnotation[] }>(),
    'Set Dpi': props<{ dpi: number }>(),
    'Toggle Legend': emptyProps(),
    'Set Workspace To Create': props<{
      workspaceToCreate: WorkspaceToCreate;
    }>(),
    'Present Calibrated Scale': props<{
      calculatedScale: {
        screenLength: number;
        screenUoM: UnitOfMeasure;
        drawingLength: number;
        drawingUoM: UnitOfMeasure;
        scaleType: ScaleType;
      };
    }>(),
    'Set Merge Mode': props<{ isMerged: boolean }>(),
    'Set Split Mode': props<{ isSplit: boolean }>(),
    'Calculate Canvas View Port': emptyProps(),
    nextDrawingViewport: props<{ nextDrawingViewport: DrawingViewport }>(),
  },
});
