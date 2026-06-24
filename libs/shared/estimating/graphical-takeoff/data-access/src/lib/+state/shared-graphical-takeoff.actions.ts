import {
  AnnotationGroup,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CancelRunData, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  CanvasTooltipInfo,
  DrawingViewport,
  MultiPageRunInfo,
  PendingCalibrationScale,
  SelectionRectangle,
  SelectionRectangleStatus,
  SelectTakeoffsRequest,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const SHARED_GRAPHICAL_TAKEOFF_ACTIONS_SOURCE = 'SharedGraphicalTakeoff Page';

export const SharedGraphicalTakeoffActions = createActionGroup({
  source: SHARED_GRAPHICAL_TAKEOFF_ACTIONS_SOURCE,
  events: {
    Init: emptyProps(),
    'Migrate Company Styles': props<{ jobId: string; industry: Industry }>(),
    'Migrate Company Styles Success': emptyProps(),
    'Migrate Company Styles Failure': emptyProps(),
    'Restore Annotation Group In Canvas': props<{ groupId: string }>(),
    'Toggle Add Image No Project Popup': (showAddImageNoProjectPopup: boolean) => ({ showAddImageNoProjectPopup }),
    'Select Annotations By Takeoff Ids': props<SelectTakeoffsRequest>(),
    'Select Annotations By Group Ids': props<{ groupIds: string[]; isExternal?: boolean }>(),
    'Draw Search Results': props<{ resultsToDraw: ResultsToDraw }>(),
    'Get Existing Counts': props<{ countableAnnotations: CountTakeoffAnnotation[] }>(),
    'Successfully Calculated Existing Counts': props<{ counts: Count[] }>(),
    Copy: emptyProps(),
    Paste: emptyProps(),
    'Undo In Run': emptyProps(),
    'Cancel Run': props<{ isExternal: boolean }>(),
    'Cancel Run Success': props<CancelRunData>(),
    'End Run': emptyProps(),
    'Set Canvas Tool': props<{ canvasTool: CanvasTool }>(),
    'Set Takeoff In Progress': props<{ takeoffInProgress: TakeoffInProgress }>(),
    'Clear Takeoff In Progress': emptyProps(),
    'Set Multi Page Run Info': props<{ multiPageRunInfo: MultiPageRunInfo }>(),
    'Clear Multi Page Run Info': emptyProps(),
    'Reset Canvas Tool': emptyProps(),
    'Zoom Canvas With Step': props<{ step: number }>(),
    'Zoom Canvas To Actual Size': emptyProps(),
    'Zoom Canvas To Fit Viewport': emptyProps(),
    'Set Point Text': props<{ showPointText: 'always' | 'whenSelected' | 'never' }>(),
    'Set Segment Length': props<{ showSegmentLengths: 'always' | 'whenSelected' | 'never' }>(),
    'Set Vertical Length': props<{ showVerticalLengths: 'always' | 'whenSelected' | 'never' }>(),
    'Toggle Annotations': emptyProps(),
    'Enable Takeoff Editing': emptyProps(),
    'Disable Takeoff Editing': emptyProps(),
    'Toggle Is Initialized Canvas Manager': props<{ initialize: boolean }>(),
    'Toggle Is Canvas Viewport Set': props<{ isSet: boolean }>(),
    'Open Layer Selector': emptyProps(),
    'Open Style Selector': emptyProps(),
    'Toggle Uncount Annotation': emptyProps(),
    'Override Uncount Annotation': emptyProps(),
    'Toggle Disconnect': emptyProps(),
    'Override Disconnect': emptyProps(),
    'Request Iso Input': props<{ group: LengthTakeoffAnnotationGroup }>(),
    'Toggle Polar Override': emptyProps(),
    'Toggle Adders And Elevations': emptyProps(),
    'Set Loaded Drawing': props<{ drawing: Drawing }>(),
    'Annotation Groups Loaded': props<{ annotationGroups: AnnotationGroup[] }>(),
    'Set Dpi': props<{ dpi: number }>(),
    'Toggle Legend': emptyProps(),
    'Set Pending Calibration Scale': props<{
      pendingCalibrationScale: PendingCalibrationScale;
    }>(),
    'Set Merge Mode': props<{ isMerged: boolean }>(),
    'Set Split Mode': props<{ isSplit: boolean }>(),
    'Calculate Canvas View Port': emptyProps(),
    nextDrawingViewport: props<{ nextDrawingViewport: DrawingViewport }>(),
    'Download Active Drawing': props<{ annotationGroups: AnnotationGroup[] }>(),
    'Rename Current Drawing': emptyProps(),
    'Display Canvas Tooltip': props<CanvasTooltipInfo>(),
    'Select Annotations By Measurement Ids On Drawing': props<{
      measurementIds: string[];
      drawingId: string;
      isExternal?: boolean;
    }>(),

    //Will need to update this to save coordinantes, willdo in later story
    'Save selection rectangle': props<{ rectangleToSave: SelectionRectangle }>(),
    'Cancel selection rectangle': props<{ rectangleId: string }>(),
    'Cancel all selection rectangles': emptyProps(),
    'Update selection rectangle status': props<{
      status: SelectionRectangleStatus;
      rectangleId: string;
      text?: string;
      itemId?: string;
    }>(),
    'Highlight Annotation Group On Hover': props<{ id: string }>(),
    'Clear Annotation Group Highlight': emptyProps(),
  },
});
