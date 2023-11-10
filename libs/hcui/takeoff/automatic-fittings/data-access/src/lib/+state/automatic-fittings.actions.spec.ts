import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

describe('AutomaticFittings Actions', () => {
  it('should return generateLineItemFittings action', () => {
    expect(
      AutomaticFittingsActions.generateLineItemFittings({
        estimateLineItem: <EstimateLineItem>{},
        automaticFittings: <EstimateLineItem[]>{},
      }).type
    ).toBe('[AutomaticFittings] Generate Line Item Fittings');
  });

  it('should return generateLineItemFittingsSuccess action', () => {
    expect(
      AutomaticFittingsActions.generateLineItemFittingsSuccess({
        estimateLineItem: <EstimateLineItem>{},
        automaticFittings: <EstimateLineItem[]>{},
      }).type
    ).toBe('[AutomaticFittings] Generate Line Item Fittings Success');
  });

  it('should return generateLineItemFittingsFailure action', () => {
    expect(AutomaticFittingsActions.generateLineItemFittingsFailure({ error: 'error' }).type).toBe(
      '[AutomaticFittings] Generate Line Item Fittings Failure'
    );
  });

  it('should return getCurrentAnnotationSolution action', () => {
    expect(
      AutomaticFittingsActions.getCurrentAnnotationSolution({
        annotationDetails: [],
        estimateLineItem: <EstimateLineItem>{},
      }).type
    ).toBe('[AutomaticFittings] Get Current Annotation Solution');
  });

  it('should return getAnnotationDetails action', () => {
    expect(
      AutomaticFittingsActions.getAnnotationDetails({
        connectorPoints: <LengthTakeoffCircleAnnotation[]>{},
        estimateLineItem: <EstimateLineItem>{},
      }).type
    ).toBe('[AutomaticFittings] Get Annotation Details');
  });

  it('should return getConnectorPoints action', () => {
    expect(AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: <EstimateLineItem>{} }).type).toBe(
      '[AutomaticFittings] Get Connector Points'
    );
  });

  it('should return getNodeSolverSolution action', () => {
    expect(
      AutomaticFittingsActions.getNodeSolverSolution({
        annotationDetails: [],
        estimateLineItem: <EstimateLineItem>{},
      }).type
    ).toBe('[AutomaticFittings] Get Node Solver Solution');
  });

  it('should return setNodeSolverResults action', () => {
    expect(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: [] }).type).toBe(
      '[AutomaticFittings] Set NodeSolver Results'
    );
  });

  it('should return clearNodes action', () => {
    expect(AutomaticFittingsActions.clearNodes().type).toBe('[AutomaticFittings] Clear Nodes');
  });

  it('should return addConnector action', () => {
    expect(
      AutomaticFittingsActions.addConnector({
        connector: <LengthTakeoffCircleAnnotation>{},
        lineSegment: <LengthTakeoffLineAnnotation>{},
        groupInformation: { id: 'id', description: 'desc' },
      }).type
    ).toBe('[Automatic Fittings] Add Connector');
  });

  it('should return removeLastConnector action', () => {
    expect(AutomaticFittingsActions.removeLastConnector().type).toBe('[Automatic Fittings] Remove Last Connector');
  });

  it('should return setNextConnector action', () => {
    expect(
      AutomaticFittingsActions.setNextConnector({
        nextConnector: <LengthTakeoffCircleAnnotation>{},
      }).type
    ).toBe('[Automatic Fittings] Set Next Connector');
  });

  it('should return clearSolutions action', () => {
    expect(AutomaticFittingsActions.clearSolutions().type).toBe('[Automatic Fittings] Clear Solutions');
  });

  it('should return getFittingSolution action', () => {
    expect(
      AutomaticFittingsActions.getFittingSolution({
        connector: <LengthTakeoffCircleAnnotation>{},
        groupInformation: { id: 'id', description: 'desc' },
      }).type
    ).toBe('[Automatic Fittings] Get Fitting Solution');
  });

  it('should return generateCustomSolution action', () => {
    expect(
      AutomaticFittingsActions.generateCustomSolution({
        lineSegments: {
          firstLine: <LengthTakeoffLineAnnotation>{ id: '2' },
          secondLine: <LengthTakeoffLineAnnotation>{ id: '3' },
        },
        groupInformation: { id: 'id', description: 'desc' },
        connectorId: '1',
      }).type
    ).toBe('[Automatic Fittings] Generate Custom Solution');
  });

  it('should return generateCustomSolutionSuccess action', () => {
    expect(
      AutomaticFittingsActions.generateCustomSolutionSuccess({
        partialLineItemFittingSolution: <EstimateLineItem>{ id: '4' },
      }).type
    ).toBe('[Automatic Fittings] Generate Custom Solution Success');
  });

  it('should return generateNoSolution action', () => {
    expect(
      AutomaticFittingsActions.generateNoSolution({
        message: null,
      }).type
    ).toBe('[Automatic Fittings] Generate With No Solution');
  });

  it('should return noSolutionForUncountedElements action', () => {
    expect(AutomaticFittingsActions.noSolutionForUncountedElements().type).toBe(
      '[Automatic Fittings] No Solution For Uncounted Elements'
    );
  });

  it('should return generateNodeSolverSolution action', () => {
    expect(AutomaticFittingsActions.generateNodeSolverSolution().type).toBe(
      '[Automatic Fittings] Generate Node Solver Solution'
    );
  });
});
