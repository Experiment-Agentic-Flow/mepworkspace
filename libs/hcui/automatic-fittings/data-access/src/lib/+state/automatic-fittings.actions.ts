
import { EstimateLineItem } from "@hcworkspace/hcui/estimate-takeoff/model";
import { Annotation } from "@hcworkspace/shared/annotations/model";
import { createAction, props } from "@ngrx/store";

  export const generateAutomaticFittings = createAction(
    '[AutomaticFittings] Generate Automatic Fittings',
    props<{ estimateLineItem: EstimateLineItem, automaticFittings: EstimateLineItem[] }>()
  );
  
  export const generateAutomaticFittingsSuccess = createAction(
    '[AutomaticFittings] Generate Automatic Fittings Success',
    props<{ estimateLineItem:EstimateLineItem, automaticFittings: EstimateLineItem[] }>()
  );
  
  export const generateAutomaticFittingsFailure = createAction(
    '[AutomaticFittings] Generate Automatic Fittings Failure',
    props<{ error: any }>()
  );

  export const getResponseFromNodeSolver = createAction(
    '[AutomaticFittings Get Response From Node Solver]',
    props<{ estimateLineItem: EstimateLineItem }>()
  );

  export const getSolutionFromNodeSolver = createAction(
    '[AutomaticFittings] Get Solution From Node Solver',
    props<{ jsonNode: any, connectorPoint: Annotation, estimateLineItem: EstimateLineItem, bendAngle: number }>()
  );

  export const getSolutionFromNodeSolverSuccess = createAction(
    '[AutomaticFittings] Get Solution From Node Solver',
    props<{ node: any }>()
  );