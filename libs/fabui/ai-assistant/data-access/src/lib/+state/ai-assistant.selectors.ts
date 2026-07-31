import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AI_ASSISTANT_FEATURE_KEY, AiAssistantState } from './ai-assistant.reducer';

const selectFeature = createFeatureSelector<AiAssistantState>(AI_ASSISTANT_FEATURE_KEY);

export const selectIsPanelOpen = createSelector(selectFeature, (state) => state.isPanelOpen);
export const selectThreadId = createSelector(selectFeature, (state) => state.threadId);
