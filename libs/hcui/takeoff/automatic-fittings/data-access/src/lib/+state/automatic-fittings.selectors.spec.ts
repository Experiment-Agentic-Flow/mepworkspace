import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { automaticFittingsQuery } from './automatic-fittings.selectors';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('AutomaticFittings Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { automaticFittings: { nodeSolverResults: [], isFittingGenerationEnabled: undefined } };
  });

  it("getNodeSolverResults() should return the value of 'nodeSolverResults'", () => {
    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const storeState = { automaticFittings: { nodeSolverResults: [nodeSolverResults] } };
    const result = automaticFittingsQuery.getNodeSolverResults(storeState);

    expect(result).toEqual([nodeSolverResults]);
  });

  it("getConnectorToSolve() should return the value of 'connectorToSolve'", () => {
    const connectorToSolve = <LengthTakeoffCircleAnnotation>{ id: '123' };
    const storeState = { automaticFittings: { connectorToSolve: connectorToSolve } };
    const result = automaticFittingsQuery.getConnectorToSolve(storeState);

    expect(result).toEqual(connectorToSolve);
  });

  it("getLineSegments() should return the value of 'lineSegments'", () => {
    const lineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];

    const storeState = { automaticFittings: { lineSegments: lineSegments } };
    const result = automaticFittingsQuery.getLineSegments(storeState);

    expect(result).toEqual(lineSegments);
  });

  it("getFittingsSolutions() should return the value of 'fittings solutions'", () => {
    const fittingsSolutions = <EstimateLineItem[]>[{ id: '1', itemDescription: 'desc1' }, { id: '2',  itemDescription: 'desc2' }];

    const storeState = { automaticFittings: { partialFittingSolutions: fittingsSolutions } };
    const result = automaticFittingsQuery.getFittingsSolutions(storeState);

    expect(result).toEqual(fittingsSolutions);
  });
});
