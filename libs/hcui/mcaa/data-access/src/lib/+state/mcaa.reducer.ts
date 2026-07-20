import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';
import * as McaaActions from './mcaa.actions';

export const MCAA_FEATURE_KEY = 'mcaa';

export interface McaaState {
  mcaaAuthDetails: McaaAuthDetails;
}

export interface McaaPartialState {
  readonly [MCAA_FEATURE_KEY]: McaaState;
}

export const initialState: McaaState = {
  mcaaAuthDetails: {
    mcaaToken: undefined,
    mcaaLinkDate: undefined,
    mcaaTokenExpired: undefined,
    invalidMcaaToken: undefined,
  },
};

export function mcaaReducer(state: McaaState = initialState, action: McaaActions.mcaaActionsUnion): McaaState {
  switch (action.type) {
    case McaaActions.saveMcaaDetails.type: {
      state = {
        ...state,
        mcaaAuthDetails: action.payload,
      };
      break;
    }

    case McaaActions.expireMcaaToken.type: {
      state = {
        ...state,
        mcaaAuthDetails: {
          mcaaToken: action.payload.mcaaToken,
          mcaaLinkDate: action.payload.mcaaLinkDate,
          mcaaTokenExpired: true,
        },
      };
      break;
    }

    case McaaActions.failedMcaaAuthentication.type: {
      state = {
        ...state,
        mcaaAuthDetails: {
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined,
          invalidMcaaToken: true,
        },
      };
      break;
    }

    case McaaActions.clearMcaaToken.type: {
      state = {
        ...initialState,
      };
    }
  }
  return state;
}
