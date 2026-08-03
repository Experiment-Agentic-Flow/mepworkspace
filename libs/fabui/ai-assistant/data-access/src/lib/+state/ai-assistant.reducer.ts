import { createReducer, on } from '@ngrx/store';
import * as AiAssistantActions from './ai-assistant.actions';

export const AI_ASSISTANT_FEATURE_KEY = 'aiAssistant';

export interface AiAssistantState {
  isPanelOpen: boolean;
  threadId: string | null;
}

export const initialState: AiAssistantState = {
  isPanelOpen: false,
  threadId: null,
};

export const aiAssistantReducer = createReducer(
  initialState,
  on(AiAssistantActions.openAiPanel, (state) => ({ ...state, isPanelOpen: true })),
  on(AiAssistantActions.closeAiPanel, (state) => ({ ...state, isPanelOpen: false })),
  on(AiAssistantActions.setThreadId, (state, { threadId }) => ({ ...state, threadId }))
);
