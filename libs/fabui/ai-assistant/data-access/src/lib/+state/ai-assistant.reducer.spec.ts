import { describe, expect, it } from '@jest/globals';
import * as AiAssistantActions from './ai-assistant.actions';
import { aiAssistantReducer, initialState } from './ai-assistant.reducer';

describe('aiAssistantReducer', () => {
  it('should return the initial state when action is unknown', () => {
    const action = { type: 'Unknown' } as any;

    const state = aiAssistantReducer(initialState, action);

    expect(state).toBe(initialState);
  });

  it('should set isPanelOpen to true when openAiPanel is dispatched', () => {
    const state = aiAssistantReducer(initialState, AiAssistantActions.openAiPanel());

    expect(state.isPanelOpen).toBe(true);
    expect(state.threadId).toBeNull();
  });

  it('should set isPanelOpen to false when closeAiPanel is dispatched', () => {
    const openState = aiAssistantReducer(initialState, AiAssistantActions.openAiPanel());

    const state = aiAssistantReducer(openState, AiAssistantActions.closeAiPanel());

    expect(state.isPanelOpen).toBe(false);
  });

  it('should set threadId when setThreadId is dispatched with a string', () => {
    const state = aiAssistantReducer(initialState, AiAssistantActions.setThreadId({ threadId: 'thread-abc' }));

    expect(state.threadId).toBe('thread-abc');
    expect(state.isPanelOpen).toBe(false);
  });

  it('should clear threadId when setThreadId is dispatched with null', () => {
    const withThread = aiAssistantReducer(initialState, AiAssistantActions.setThreadId({ threadId: 'thread-abc' }));

    const state = aiAssistantReducer(withThread, AiAssistantActions.setThreadId({ threadId: null }));

    expect(state.threadId).toBeNull();
  });
});
