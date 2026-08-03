import { describe, expect, it } from '@jest/globals';
import { AiAssistantState } from './ai-assistant.reducer';
import { selectIsPanelOpen, selectThreadId } from './ai-assistant.selectors';

describe('ai-assistant.selectors', () => {
  const closedState: AiAssistantState = {
    isPanelOpen: false,
    threadId: null,
  };

  const openState: AiAssistantState = {
    isPanelOpen: true,
    threadId: 'thread-123',
  };

  it('should select isPanelOpen when panel is closed', () => {
    expect(selectIsPanelOpen.projector(closedState)).toBe(false);
  });

  it('should select isPanelOpen when panel is open', () => {
    expect(selectIsPanelOpen.projector(openState)).toBe(true);
  });

  it('should select threadId when thread is absent', () => {
    expect(selectThreadId.projector(closedState)).toBeNull();
  });

  it('should select threadId when thread is present', () => {
    expect(selectThreadId.projector(openState)).toBe('thread-123');
  });
});
