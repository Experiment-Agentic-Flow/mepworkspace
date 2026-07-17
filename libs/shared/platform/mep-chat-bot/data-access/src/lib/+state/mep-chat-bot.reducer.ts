import { SessionResponse } from '../models/session-response.model';
import * as MepChatBotActions from './mep-chat-bot.actions';

export const MEP_CHAT_BOT_FEATURE_KEY = 'chatBot';

export interface MepChatBotState {
  isChatBotOpen: boolean;
  sessionResponse: SessionResponse | null;
}

export const mepChatBotInitialState: MepChatBotState = {
  isChatBotOpen: false,
  sessionResponse: null,
};

export function mepChatBotReducer(
  state = mepChatBotInitialState,
  action: MepChatBotActions.MepChatBotActionsUnion
): MepChatBotState {
  switch (action.type) {
    case MepChatBotActions.MepChatBotActionTypes.OpenChatBot: {
      const result = {
        ...state,
        isChatBotOpen: true,
      };
      return result;
    }

    case MepChatBotActions.MepChatBotActionTypes.CloseChatBot: {
      const result = {
        ...state,
        isChatBotOpen: false,
      };
      return result;
    }

    case MepChatBotActions.MepChatBotActionTypes.InitializeSessionSuccess: {
      const result = {
        ...state,
        sessionResponse: action.sessionResponse,
      };
      return result;
    }

    case MepChatBotActions.MepChatBotActionTypes.InitializeSessionFailure: {
      const result = {
        ...state,
        sessionResponse: null,
      };
      return result;
    }

    case MepChatBotActions.MepChatBotActionTypes.RefreshSessionSuccess: {
      const result = {
        ...state,
        sessionResponse: action.sessionResponse,
      };
      return result;
    }

    case MepChatBotActions.MepChatBotActionTypes.RefreshSessionFailure: {
      const result = {
        ...state,
        sessionResponse: null,
      };
      return result;
    }

    default: {
      return state;
    }
  }
}
