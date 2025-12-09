import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as AutomaticFittingsBroadcastAction from './automatic-fittings-broadcast.actions';
import * as AutomaticFittingsToggleBroadcastActions from './automatic-fittings-toggle/automatic-fittings-toggle-broadcast.actions';
import * as AutomaticFittingToggleAction from './automatic-fittings-toggle/automatic-fittings-toggle.actions';
import * as AutomaticFittingsAction from './automatic-fittings.actions';

export const AUTOMATIC_FITTINGS_FEATURE_KEY = 'automaticFittings';

export interface AutomaticFittingsState {
  isFittingGenerationEnabled: boolean;
  isFittingGenerationSupported: boolean;
  connectors: LengthTakeoffCircleAnnotation[];
  lineSegments: LengthTakeoffLineAnnotation[];
  connectorToSolve: LengthTakeoffCircleAnnotation;
  partialFittingSolutions: Partial<EstimateLineItem>[];
}

export interface AutomaticFittingsPartialState {
  readonly [AUTOMATIC_FITTINGS_FEATURE_KEY]: AutomaticFittingsState;
}

export const initialState: AutomaticFittingsState = {
  isFittingGenerationEnabled: true,
  isFittingGenerationSupported: false,
  connectors: [],
  lineSegments: [],
  connectorToSolve: undefined,
  partialFittingSolutions: [],
};

const automaticFittingsReducer = createReducer(
  initialState,
  on(
    AutomaticFittingToggleAction.generateFittingsToggled,
    AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggled,
    (state) => ({
      ...state,
      isFittingGenerationEnabled: !state.isFittingGenerationEnabled,
    })
  ),
  on(
    AutomaticFittingsAction.setAutoFittingsSupported,
    AutomaticFittingsToggleBroadcastActions.broadcastSetAutoFittingsSupported,
    (state, action) => ({
      ...state,
      isFittingGenerationSupported: action.isSupported,
      isFittingGenerationEnabled: action.isSupported ? state.isFittingGenerationEnabled : false,
    })
  ),
  on(AutomaticFittingsAction.addConnector, AutomaticFittingsBroadcastAction.broadcastAddConnector, (state, action) => ({
    ...state,
    connectors: action.connector ? [...state.connectors, action.connector] : [...state.connectors],
    lineSegments: action.lineSegment ? [...state.lineSegments, action.lineSegment] : [...state.lineSegments],
  })),
  on(
    AutomaticFittingsAction.removeLastConnector,
    AutomaticFittingsBroadcastAction.broadcastRemoveLastConnector,
    (state, action) => {
      const connectorsAfterUndo = action.connectorId
        ? state.connectors.filter(c => c.id !== action.connectorId)
        : state.connectors;
      const lineSegmentsAfterUndo = action.lineId
        ? state.lineSegments.filter(l => l.id !== action.lineId)
        : state.lineSegments;
      const partialFittingSolutions = action.hasBend
          ? state.partialFittingSolutions.slice(0, state.partialFittingSolutions.length - 1)
          : state.partialFittingSolutions;
      return {
        ...state,
        connectors: connectorsAfterUndo,
        lineSegments: lineSegmentsAfterUndo,
        partialFittingSolutions: partialFittingSolutions,
      };
    }
  ),
  on(AutomaticFittingsAction.setNextConnector, (state, action) => ({
    ...state,
    connectorToSolve: action.nextConnector,
  })),
  on(AutomaticFittingsAction.clearSolutions, AutomaticFittingsBroadcastAction.broadcastClearSolutions, (state) => ({
    ...state,
    connectors: [],
    lineSegments: [],
    connectorToSolve: undefined,
    partialFittingSolutions: [],
  })),
  on(AutomaticFittingsAction.generateCustomSolutionSuccess, (state, action) => ({
    ...state,
    partialFittingSolutions: [...state.partialFittingSolutions, action.partialLineItemFittingSolution],
  }))
);

export function reducer(state: AutomaticFittingsState | undefined, action: Action) {
  return automaticFittingsReducer(state, action);
}
