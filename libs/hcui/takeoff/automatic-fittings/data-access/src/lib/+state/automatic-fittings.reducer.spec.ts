import * as AutomaticFittingsActions from './automatic-fittings.actions';
import * as AutomaticFittingsToggleActions from './automatic-fittings-toggle/automatic-fittings-toggle.actions';
import { AutomaticFittingsState, reducer, initialState } from './automatic-fittings.reducer';
import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('AutomaticFittings Reducer', () => {
  it('should set the nodeSolverResults in state when setNodeSolverResults is executed', () => {
    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const state = {
      ...initialState,
      nodeSolverResults: [],
    };

    const action = AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults });
    const result: AutomaticFittingsState = reducer(state, action);

    expect(result.nodeSolverResults).toEqual([nodeSolverResults]);
  });

  it('should clear the nodeResponse', () => {
    const action = AutomaticFittingsActions.clearNodes();
    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const newState = {
      ...initialState,
      nodeSolverResults: [nodeSolverResults],
    };

    const result: AutomaticFittingsState = reducer(newState, action);

    expect(result.nodeSolverResults).toEqual([]);
  });

  describe('generateFittingsToggleInit', () => {
    [
      { currentValue: undefined, expectedValue: true },
      { currentValue: false, expectedValue: false },
      { currentValue: true, expectedValue: true },
    ].forEach((testCase) => {
      it('should ONLY update the flag to be enabled when the toggle has not previously been set', () => {
        const state = {
          ...initialState,
          isFittingGenerationEnabled: testCase.currentValue,
        };
        const result = reducer(state, AutomaticFittingsToggleActions.generateFittingsToggleInit());

        expect(result.isFittingGenerationEnabled).toEqual(testCase.expectedValue);
      });
    });
  });

  describe('generateFittingsToggled', () => {
    [
      { currentValue: true, expectedValue: false },
      { currentValue: false, expectedValue: true },
      { currentValue: undefined, expectedValue: true },
    ].forEach((testCase) => {
      it('should toggle the flag to be the opposite of the current value', () => {
        const state = {
          ...initialState,
          isFittingGenerationEnabled: testCase.currentValue,
        };
        const result = reducer(state, AutomaticFittingsToggleActions.generateFittingsToggled());

        expect(result.isFittingGenerationEnabled).toEqual(testCase.expectedValue);
      });
    });
  });

  it('should set connector to solve with the payload on setNextConnector', () => {
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectorToSolve: undefined,
    };

    const expectedNextConnector = <any>{ id: '12' };
    const result = reducer(state, AutomaticFittingsActions.setNextConnector({ nextConnector: expectedNextConnector }));

    expect(result.connectorToSolve).toEqual(expectedNextConnector);
  });

  it('should update the connectors and lineSegments lists on addConnector', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments,
    };
    const connectorOnAction = <LengthTakeoffCircleAnnotation>{ id: '3' };
    const lineSegmentOnAction = <LengthTakeoffLineAnnotation>{ id: '6' };

    const result = reducer(
      state,
      AutomaticFittingsActions.addConnector({
        connector: connectorOnAction,
        lineSegment: lineSegmentOnAction,
        groupInformation: undefined,
      })
    );

    const expectedConnectors = [...currentConnectors, connectorOnAction];
    const expectedLineSegments = [...currentLineSegments, lineSegmentOnAction];

    expect(result.connectors).toEqual(expectedConnectors);
    expect(result.lineSegments).toEqual(expectedLineSegments);
  });

  it('should remove the last item in the connectors, lineSegments lists, fittingSolutions and update connectorToSolve on removeLastConnector', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
    const fittingSolutions = <EstimateLineItem[]>[{ id: '112' }, { id: '1122' }];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments,
      connectorToSolve: currentConnectors[1],
      partialFittingSolutions: fittingSolutions
    };

    const result = reducer(state, AutomaticFittingsActions.removeLastConnector());

    const expectedConnectors = [currentConnectors[0]];
    const expectedLineSegments = [currentLineSegments[0]];
    const expectedConnectorToSolve = currentConnectors[0];
    const expectedFittingSolutions = [fittingSolutions[0]];

    expect(result.connectors).toEqual(expectedConnectors);
    expect(result.lineSegments).toEqual(expectedLineSegments);
    expect(result.connectorToSolve).toEqual(expectedConnectorToSolve);
    expect(result.partialFittingSolutions).toEqual(expectedFittingSolutions);
  });

  it('should remove the connectors, lineSegments, fittingSolutions and connectorToSolve on clearSolutions', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments,
      connectorToSolve: currentConnectors[1],
      partialFittingSolutions: [<EstimateLineItem>{ id: '12' }]
    };

    const result = reducer(state, AutomaticFittingsActions.clearSolutions());

    expect(result.connectors).toEqual([]);
    expect(result.lineSegments).toEqual([]);
    expect(result.connectorToSolve).toEqual(undefined);
    expect(result.partialFittingSolutions).toEqual([]);
  });

  it('should set fittingSolutions on generateCustomSolutionSuccess', () => {
    const fittingSolutions = [<EstimateLineItem>{ id: '1' }];
    const state = <AutomaticFittingsState>{
      ...initialState,
      partialFittingSolutions: fittingSolutions,
    };

    const expectedLineItemFittingSolution = <any>{ id: '12' };
    const result = reducer(state, AutomaticFittingsActions.generateCustomSolutionSuccess({ partialLineItemFittingSolution: expectedLineItemFittingSolution }));

    expect(result.partialFittingSolutions).toEqual([...fittingSolutions, expectedLineItemFittingSolution]);
  });
});
