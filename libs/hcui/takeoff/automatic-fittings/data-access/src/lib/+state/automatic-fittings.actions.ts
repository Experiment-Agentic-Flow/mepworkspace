import { LengthTakeoffCircleAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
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
