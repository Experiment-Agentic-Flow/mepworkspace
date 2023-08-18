import * as AutomaticFittingsActions from './automatic-fittings.actions';
import * as AutomaticFittingsToggleActions from './automatic-fittings-toggle/automatic-fittings-toggle.actions';
import { AutomaticFittingsState, reducer, initialState } from './automatic-fittings.reducer';
import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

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

  it('should set next connector value from action on setNextConnector', () => {
    const state = <AutomaticFittingsState>{
      ...initialState,
      nextConnector: undefined,
    };

    const expectedNextConnector = <any>{ id: '12'};
    const result = reducer(state, AutomaticFittingsActions.setNextConnector({nextConnector: expectedNextConnector}));

    expect(result.nextConnector).toEqual(expectedNextConnector);
  });

  it('should update the connectors and lineSegments lists on addConnector', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[ { id:'1' }, { id: '2'}];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[ { id:'9' }, { id: '8'}];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments
    };
    const connectorOnAction = <LengthTakeoffCircleAnnotation>{ id: '3'};
    const lineSegmentsOnAction = <LengthTakeoffLineAnnotation[]>[ { id:'7' }, { id: '6'}];

    const result = reducer(state, AutomaticFittingsActions.addConnector({ connector: connectorOnAction, lineSegments: lineSegmentsOnAction, groupInformation: undefined }));

    const expectedConnectors = [...currentConnectors, connectorOnAction];
    const expectedLineSegments = [...currentLineSegments, ...lineSegmentsOnAction];

    expect(result.connectors).toEqual(expectedConnectors);
    expect(result.lineSegments).toEqual(expectedLineSegments);
  });

  it('should remove the last item in the connectors, lineSegments lists and update nextConnector on removeLastConnector', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[ { id:'1' }, { id: '2'}];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[ { id:'9' }, { id: '8'}];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments,
      nextConnector: currentConnectors[1]
    };

    const result = reducer(state, AutomaticFittingsActions.removeLastConnector());

    const expectedConnectors = [currentConnectors[0]];
    const expectedLineSegments = [currentLineSegments[0]];
    const expectedNextConnector = currentConnectors[0];

    expect(result.connectors).toEqual(expectedConnectors);
    expect(result.lineSegments).toEqual(expectedLineSegments);
    expect(result.nextConnector).toEqual(expectedNextConnector);
  });

  it('should remove the connectors, lineSegments and nextConnector on clearSolutions', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[ { id:'1' }, { id: '2'}];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[ { id:'9' }, { id: '8'}];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments,
      nextConnector: currentConnectors[1]
    };

    const result = reducer(state, AutomaticFittingsActions.clearSolutions());

    expect(result.connectors).toEqual([]);
    expect(result.lineSegments).toEqual([]);
    expect(result.nextConnector).toEqual(undefined);
  });
});
