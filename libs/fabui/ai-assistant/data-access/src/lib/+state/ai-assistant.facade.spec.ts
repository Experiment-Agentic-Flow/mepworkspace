import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as AiAssistantActions from './ai-assistant.actions';
import { AiAssistantFacade } from './ai-assistant.facade';
import { AI_ASSISTANT_FEATURE_KEY, initialState } from './ai-assistant.reducer';
import { selectIsPanelOpen, selectThreadId } from './ai-assistant.selectors';

describe('AiAssistantFacade', () => {
  let subject: AiAssistantFacade;
  let store: MockStore;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [
        AiAssistantFacade,
        provideMockStore({
          initialState: {
            [AI_ASSISTANT_FEATURE_KEY]: initialState,
          },
        }),
      ],
    });

    subject = TestBed.inject(AiAssistantFacade);
    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');
  });

  it('should expose isPanelOpen and threadId signals from the store when initialized', () => {
    expect(subject.isPanelOpen()).toBe(false);
    expect(subject.threadId()).toBeNull();
  });

  it('should update isPanelOpen signal when store selector emits true', () => {
    store.overrideSelector(selectIsPanelOpen, true);
    store.refreshState();

    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should update threadId signal when store selector emits a thread id', () => {
    store.overrideSelector(selectThreadId, 'thread-xyz');
    store.refreshState();

    expect(subject.threadId()).toBe('thread-xyz');
  });

  it('should dispatch openAiPanel when openPanel is called', () => {
    subject.openPanel();

    expect(store.dispatch).toHaveBeenCalledWith(AiAssistantActions.openAiPanel());
  });

  it('should dispatch closeAiPanel when closePanel is called', () => {
    subject.closePanel();

    expect(store.dispatch).toHaveBeenCalledWith(AiAssistantActions.closeAiPanel());
  });

  it('should dispatch setThreadId when setThreadId is called with a string', () => {
    subject.setThreadId('thread-1');

    expect(store.dispatch).toHaveBeenCalledWith(AiAssistantActions.setThreadId({ threadId: 'thread-1' }));
  });

  it('should dispatch setThreadId when setThreadId is called with null', () => {
    subject.setThreadId(null);

    expect(store.dispatch).toHaveBeenCalledWith(AiAssistantActions.setThreadId({ threadId: null }));
  });
});
