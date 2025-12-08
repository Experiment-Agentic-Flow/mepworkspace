import * as AutomaticFittingsActions from './automatic-fittings.actions';
import * as AutomaticFittingsAction from './automatic-fittings.actions';
import * as AutomaticFittingsToggleActions from './automatic-fittings-toggle/automatic-fittings-toggle.actions';
import { AutomaticFittingsState, reducer, initialState } from './automatic-fittings.reducer';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('AutomaticFittings Reducer', () => {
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

  describe('setAutoFittingsSupported', () => {
    it('when not supported, should disable fitting generation', () => {
      const result = reducer(
        { ...initialState, isFittingGenerationSupported: true, isFittingGenerationEnabled: true },
        AutomaticFittingsAction.setAutoFittingsSupported({ isSupported: false })
      );

      expect(result.isFittingGenerationSupported).toEqual(false);
      expect(result.isFittingGenerationEnabled).toEqual(false);
    });

    it('when supported, should not disable fitting generation', () => {
      const result = reducer(
        { ...initialState, isFittingGenerationSupported: true, isFittingGenerationEnabled: true },
        AutomaticFittingsAction.setAutoFittingsSupported({ isSupported: true })
      );

      expect(result.isFittingGenerationSupported).toEqual(true);
      expect(result.isFittingGenerationEnabled).toEqual(true);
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

  describe('addConnector', () => {
    it('should add connector and lineSegment when connector is provided', () => {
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

      expect(result.connectors).toEqual([...currentConnectors, connectorOnAction]);
      expect(result.lineSegments).toEqual([...currentLineSegments, lineSegmentOnAction]);
    });

    it('should add lineSegment but not connector when connector is null', () => {
      const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
      const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
      const state = <AutomaticFittingsState>{
        ...initialState,
        connectors: currentConnectors,
        lineSegments: currentLineSegments,
      };
      const lineSegmentOnAction = <LengthTakeoffLineAnnotation>{ id: '6' };

      const result = reducer(
        state,
        AutomaticFittingsActions.addConnector({
          connector: null,
          lineSegment: lineSegmentOnAction,
          groupInformation: undefined,
        })
      );

      expect(result.connectors).toEqual(currentConnectors);
      expect(result.lineSegments).toEqual([...currentLineSegments, lineSegmentOnAction]);
    });

    it('should add lineSegment but not connector when connector is undefined', () => {
      const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }];
      const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }];
      const state = <AutomaticFittingsState>{
        ...initialState,
        connectors: currentConnectors,
        lineSegments: currentLineSegments,
      };
      const lineSegmentOnAction = <LengthTakeoffLineAnnotation>{ id: '10' };

      const result = reducer(
        state,
        AutomaticFittingsActions.addConnector({
          connector: undefined,
          lineSegment: lineSegmentOnAction,
          groupInformation: undefined,
        })
      );

      expect(result.connectors).toEqual(currentConnectors);
      expect(result.lineSegments).toEqual([...currentLineSegments, lineSegmentOnAction]);
    });

    it('should handle adding to empty state', () => {
      const state = <AutomaticFittingsState>{
        ...initialState,
        connectors: [],
        lineSegments: [],
      };
      const connectorOnAction = <LengthTakeoffCircleAnnotation>{ id: '1' };
      const lineSegmentOnAction = <LengthTakeoffLineAnnotation>{ id: '1' };

      const result = reducer(
        state,
        AutomaticFittingsActions.addConnector({
          connector: connectorOnAction,
          lineSegment: lineSegmentOnAction,
          groupInformation: undefined,
        })
      );

      expect(result.connectors).toEqual([connectorOnAction]);
      expect(result.lineSegments).toEqual([lineSegmentOnAction]);
    });

    it('should not mutate original state arrays', () => {
      const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }];
      const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }];
      const state = <AutomaticFittingsState>{
        ...initialState,
        connectors: currentConnectors,
        lineSegments: currentLineSegments,
      };
      const connectorOnAction = <LengthTakeoffCircleAnnotation>{ id: '2' };
      const lineSegmentOnAction = <LengthTakeoffLineAnnotation>{ id: '10' };

      const result = reducer(
        state,
        AutomaticFittingsActions.addConnector({
          connector: connectorOnAction,
          lineSegment: lineSegmentOnAction,
          groupInformation: undefined,
        })
      );

      expect(state.connectors).toEqual([{ id: '1' }]);
      expect(state.lineSegments).toEqual([{ id: '9' }]);
      expect(result.connectors).not.toBe(state.connectors);
      expect(result.lineSegments).not.toBe(state.lineSegments);
    });
  });

  describe('removeLastConnector', () => {
    describe('when hasBend is true', () => {
      it('should remove last connector, lineSegment, fitting solution and update connectorToSolve', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }, { id: '3' }];
        const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }, { id: '7' }];
        const fittingSolutions = <EstimateLineItem[]>[{ id: '112' }, { id: '1122' }, { id: '1123' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: currentLineSegments,
          connectorToSolve: currentConnectors[2],
          partialFittingSolutions: fittingSolutions,
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: true }));

        expect(result.connectors).toEqual([currentConnectors[0], currentConnectors[1]]);
        expect(result.lineSegments).toEqual([currentLineSegments[0], currentLineSegments[1]]);
        expect(result.connectorToSolve).toEqual(currentConnectors[1]);
        expect(result.partialFittingSolutions).toEqual([fittingSolutions[0], fittingSolutions[1]]);
      });

      it('should handle removal when only one connector exists', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }];
        const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }];
        const fittingSolutions = <EstimateLineItem[]>[{ id: '112' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: currentLineSegments,
          connectorToSolve: currentConnectors[0],
          partialFittingSolutions: fittingSolutions,
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: true }));

        expect(result.connectors).toEqual([]);
        expect(result.lineSegments).toEqual([]);
        expect(result.connectorToSolve).toEqual(undefined);
        expect(result.partialFittingSolutions).toEqual([]);
      });

      it('should handle removal when empty arrays exist', () => {
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: [],
          lineSegments: [],
          connectorToSolve: undefined,
          partialFittingSolutions: [],
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: true }));

        expect(result.connectors).toEqual([]);
        expect(result.lineSegments).toEqual([]);
        expect(result.connectorToSolve).toEqual(undefined);
        expect(result.partialFittingSolutions).toEqual([]);
      });

      it('should not mutate original state arrays', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
        const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
        const fittingSolutions = <EstimateLineItem[]>[{ id: '112' }, { id: '1122' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: currentLineSegments,
          connectorToSolve: currentConnectors[1],
          partialFittingSolutions: fittingSolutions,
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: true }));

        expect(state.connectors).toEqual([{ id: '1' }, { id: '2' }]);
        expect(state.lineSegments).toEqual([{ id: '9' }, { id: '8' }]);
        expect(state.partialFittingSolutions).toEqual([{ id: '112' }, { id: '1122' }]);
        expect(result.connectors).not.toBe(state.connectors);
        expect(result.lineSegments).not.toBe(state.lineSegments);
        expect(result.partialFittingSolutions).not.toBe(state.partialFittingSolutions);
      });
    });

    describe('when hasBend is false', () => {
      it('should remove only lineSegment and keep connectors, connectorToSolve, and fitting solutions', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
        const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
        const fittingSolutions = <EstimateLineItem[]>[{ id: '112' }, { id: '1122' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: currentLineSegments,
          connectorToSolve: currentConnectors[1],
          partialFittingSolutions: fittingSolutions,
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: false }));

        expect(result.connectors).toEqual(currentConnectors);
        expect(result.lineSegments).toEqual([currentLineSegments[0]]);
        expect(result.connectorToSolve).toEqual(currentConnectors[1]);
        expect(result.partialFittingSolutions).toEqual(fittingSolutions);
      });

      it('should handle single lineSegment removal', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }];
        const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: currentLineSegments,
          connectorToSolve: currentConnectors[0],
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: false }));

        expect(result.connectors).toEqual(currentConnectors);
        expect(result.lineSegments).toEqual([]);
        expect(result.connectorToSolve).toEqual(currentConnectors[0]);
      });

      it('should handle empty lineSegments array', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: [],
          connectorToSolve: currentConnectors[0],
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: false }));

        expect(result.connectors).toEqual(currentConnectors);
        expect(result.lineSegments).toEqual([]);
        expect(result.connectorToSolve).toEqual(currentConnectors[0]);
      });

      it('should not mutate original state arrays', () => {
        const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
        const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
        const state = <AutomaticFittingsState>{
          ...initialState,
          connectors: currentConnectors,
          lineSegments: currentLineSegments,
          connectorToSolve: currentConnectors[1],
        };

        const result = reducer(state, AutomaticFittingsActions.removeLastConnector({ hasBend: false }));

        expect(state.connectors).toEqual([{ id: '1' }, { id: '2' }]);
        expect(state.lineSegments).toEqual([{ id: '9' }, { id: '8' }]);
        expect(result.lineSegments).not.toBe(state.lineSegments);
      });
    });
  });

  it('should remove the connectors, lineSegments, fittingSolutions and connectorToSolve on clearSolutions', () => {
    const currentConnectors = <LengthTakeoffCircleAnnotation[]>[{ id: '1' }, { id: '2' }];
    const currentLineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '9' }, { id: '8' }];
    const state = <AutomaticFittingsState>{
      ...initialState,
      connectors: currentConnectors,
      lineSegments: currentLineSegments,
      connectorToSolve: currentConnectors[1],
      partialFittingSolutions: [<EstimateLineItem>{ id: '12' }],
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
    const result = reducer(
      state,
      AutomaticFittingsActions.generateCustomSolutionSuccess({
        partialLineItemFittingSolution: expectedLineItemFittingSolution,
      })
    );

    expect(result.partialFittingSolutions).toEqual([...fittingSolutions, expectedLineItemFittingSolution]);
  });
});
