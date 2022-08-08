import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

describe('AutomaticFittings Actions', () => {
  it('should return generateAutomaticFittings action', () => {
    expect(AutomaticFittingsActions.generateAutomaticFittings({ estimateLineItem: <EstimateLineItem>{}, automaticFittings: <EstimateLineItem[]>{} }).type).toBe(
      '[AutomaticFittings] Generate Automatic Fittings'
    );
  });

  it('should return generateAutomaticFittingsSuccess action', () => {
    expect(AutomaticFittingsActions.generateAutomaticFittingsSuccess({ estimateLineItem: <EstimateLineItem>{}, automaticFittings: <EstimateLineItem[]>{} }).type).toBe(
      '[AutomaticFittings] Generate Automatic Fittings Success'
    );
  });

  it('should return generateAutomaticFittingsFailure action', () => {
    expect(AutomaticFittingsActions.generateAutomaticFittingsFailure({ error: "error" }).type).toBe(
      '[AutomaticFittings] Generate Automatic Fittings Failure'
    );
  });

  it('should return getAnnotationDetails action', () => {
    expect(AutomaticFittingsActions.getAnnotationDetails({ connectorPoints: <Annotation[]>{}, estimateLineItem: <EstimateLineItem>{} }).type).toBe(
      '[AutomaticFittings] Get Annotation Details'
    );
  });

  it('should return getConnectorPoints action', () => {
    expect(AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: <EstimateLineItem>{} }).type).toBe(
      '[AutomaticFittings] Get Connector Points'
    );
  });

  it('should return getNodeSolverSolution action', () => {
    expect(AutomaticFittingsActions.getNodeSolverSolution({ annotationDetails: <any[]>{}, estimateLineItem: <EstimateLineItem>{} }).type).toBe(
      '[AutomaticFittings] Get Node Solver Solution'
    );
  });

  it('should return setNodeSolverResults action', () => {
    expect(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: <any[]>{} }).type).toBe(
      '[AutomaticFittings] Set NodeSolver Results'
    );
  });

  it('should return clearNodes action', () => {
    expect(AutomaticFittingsActions.clearNodes().type).toBe(
      '[AutomaticFittings] Clear Nodes'
    );
  });
});
