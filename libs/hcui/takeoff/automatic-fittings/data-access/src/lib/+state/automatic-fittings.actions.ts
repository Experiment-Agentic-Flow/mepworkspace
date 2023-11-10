import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';
import { AutomaticFittingsAnnotationDetails } from '../services/automatic-fittings-solver.service';

export const generateLineItemFittings = createAction(
  '[AutomaticFittings] Generate Line Item Fittings',
  props<{ estimateLineItem: EstimateLineItem; automaticFittings: EstimateLineItem[] }>()
);

export const generateLineItemFittingsSuccess = createAction(
  '[AutomaticFittings] Generate Line Item Fittings Success',
  props<{ estimateLineItem: EstimateLineItem; automaticFittings: EstimateLineItem[] }>()
);

export const generateLineItemFittingsFailure = createAction(
  '[AutomaticFittings] Generate Line Item Fittings Failure',
  props<{ error: any }>()
);

export const getAnnotationDetails = createAction(
  '[AutomaticFittings] Get Annotation Details',
  props<{ connectorPoints: LengthTakeoffCircleAnnotation[]; estimateLineItem: EstimateLineItem }>()
);

export const getConnectorPoints = createAction(
  '[AutomaticFittings] Get Connector Points',
  props<{ estimateLineItem: EstimateLineItem }>()
);

export const getCurrentAnnotationSolution = createAction(
  '[AutomaticFittings] Get Current Annotation Solution',
  props<{ annotationDetails: AutomaticFittingsAnnotationDetails[]; estimateLineItem: EstimateLineItem }>()
);

export const getNodeSolverSolution = createAction(
  '[AutomaticFittings] Get Node Solver Solution',
  props<{ annotationDetails: AutomaticFittingsAnnotationDetails[]; estimateLineItem: EstimateLineItem }>()
);

export const setNodeSolverResults = createAction(
  '[AutomaticFittings] Set NodeSolver Results',
  props<{ nodeSolverResults: any[] }>()
);

export const clearNodes = createAction('[AutomaticFittings] Clear Nodes');

export const addConnector = createAction('[Automatic Fittings] Add Connector', props<{
  connector: LengthTakeoffCircleAnnotation,
  lineSegment: LengthTakeoffLineAnnotation,
  groupInformation: { id: string, description: string }
}>());
export const removeLastConnector = createAction('[Automatic Fittings] Remove Last Connector');
export const setNextConnector = createAction('[Automatic Fittings] Set Next Connector', props<{ nextConnector: LengthTakeoffCircleAnnotation }>());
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
  }>()
);
export const generateCustomSolutionSuccess = createAction(
  '[Automatic Fittings] Generate Custom Solution Success',
  props<{ partialLineItemFittingSolution: Partial<EstimateLineItem> }>()
);

export const generateNoSolutionSuccess = createAction(
  '[Automatic Fittings] Generate With No Solution',
  props<{ message: any }>()
);
export const generateNodeSolverSolution = createAction('[Automatic Fittings] Generate Node Solver Solution');
