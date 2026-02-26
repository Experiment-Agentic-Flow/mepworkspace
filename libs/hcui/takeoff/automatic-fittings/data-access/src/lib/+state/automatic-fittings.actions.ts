import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const addConnector = createAction(
  '[Automatic Fittings] Add Connector',
  props<{
    connector: LengthTakeoffCircleAnnotation;
    lineSegment: LengthTakeoffLineAnnotation;
    groupInformation: { id: string; description: string };
  }>()
);
export const removeLastConnector = createAction(
  '[Automatic Fittings] Remove Last Connector',
  props<{ hasBend: boolean; connectorId?: string; lineId?: string }>()
);

export const setNextConnector = createAction(
  '[Automatic Fittings] Set Next Connector',
  props<{ nextConnector: LengthTakeoffCircleAnnotation }>()
);

export const clearSolutions = createAction('[Automatic Fittings] Clear Solutions');

export const getFittingSolution = createAction(
  '[Automatic Fittings] Get Fitting Solution',
  props<{
    connector: LengthTakeoffCircleAnnotation;
    groupInformation: { id: string; description: string };
  }>()
);
export const noSolutionForUncountedElements = createAction('[Automatic Fittings] No Solution For Uncounted Elements');

export const generateCustomSolution = createAction(
  '[Automatic Fittings] Generate Custom Solution',
  props<{
    lineSegments: { firstLine: LengthTakeoffLineAnnotation; secondLine: LengthTakeoffLineAnnotation };
    groupInformation: { id: string; description: string };
    connectorId: string;
    drawingId: string;
  }>()
);

export const generateCustomSolutionSuccess = createAction(
  '[Automatic Fittings] Generate Custom Solution Success',
  props<{ partialLineItemFittingSolution: Partial<EstimateLineItem> }>()
);

export const skipZeroDegreesBendSolution = createAction('[Automatic Fittings] Skip Zero Degrees Bend Solution');

export const setAutoFittingsSupported = createAction(
  '[Automatic Fittings] Set Auto Fittings Supported',
  props<{ isSupported: boolean }>()
);
