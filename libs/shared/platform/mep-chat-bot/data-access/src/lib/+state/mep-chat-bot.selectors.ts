import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MEP_CHAT_BOT_FEATURE_KEY, MepChatBotState } from './mep-chat-bot.reducer';

const getMepChatBotState = createFeatureSelector<MepChatBotState>(MEP_CHAT_BOT_FEATURE_KEY);
const getSessionResponse = createSelector(getMepChatBotState, (state: MepChatBotState) => state.sessionResponse);
const getIsChatBotOpen = createSelector(getMepChatBotState, (state: MepChatBotState) => state.isChatBotOpen);

export const mepChatBotQuery = {
  getSessionResponse,
  getIsChatBotOpen,
};
