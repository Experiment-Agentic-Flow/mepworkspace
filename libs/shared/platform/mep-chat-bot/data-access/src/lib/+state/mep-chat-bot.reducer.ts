import { SessionResponse } from '../models/session-response.model';
import * as MepChatBotActions from './mep-chat-bot.actions';

export const MEP_CHAT_BOT_FEATURE_KEY = 'mepchatbot';

export interface MepChatBotState {
  sessionResponse: SessionResponse | null;
}

export const mepChatBotInitialState: MepChatBotState = {
  sessionResponse: null
};

export function mepChatBotReducer(
  state = mepChatBotInitialState,
  action: MepChatBotActions.MepChatBotActionsUnion
): MepChatBotState {
  switch (action.type) {
    case MepChatBotActions.MepChatBotActionTypes.InitializeChatBotSessionSuccess: {
      const result = {
        ...state,
        sessionResponse: action.sessionResponse
      };
      return result;
    }

    case MepChatBotActions.MepChatBotActionTypes.InitializeChatBotSessionFailure: {
      const result = {
        ...state,
        sessionResponse: null
      };
      return result;
    }

    default: {
      return state;
    }
  }
}
