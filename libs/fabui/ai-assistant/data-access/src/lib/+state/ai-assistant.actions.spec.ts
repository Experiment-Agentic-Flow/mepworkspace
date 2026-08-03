import { describe, expect, it } from '@jest/globals';
import * as AiAssistantActions from './ai-assistant.actions';

describe('ai-assistant.actions', () => {
  it('should create openAiPanel action when invoked', () => {
    const action = AiAssistantActions.openAiPanel();

    expect(action.type).toBe('[FabUI AI] Open Panel');
  });

  it('should create closeAiPanel action when invoked', () => {
    const action = AiAssistantActions.closeAiPanel();

    expect(action.type).toBe('[FabUI AI] Close Panel');
  });

  it('should create setThreadId action when a thread id is provided', () => {
    const action = AiAssistantActions.setThreadId({ threadId: 'thread-1' });

    expect(action.type).toBe('[FabUI AI] Set Thread Id');
    expect(action.threadId).toBe('thread-1');
  });

  it('should create setThreadId action when thread id is null', () => {
    const action = AiAssistantActions.setThreadId({ threadId: null });

    expect(action.type).toBe('[FabUI AI] Set Thread Id');
    expect(action.threadId).toBeNull();
  });
});
