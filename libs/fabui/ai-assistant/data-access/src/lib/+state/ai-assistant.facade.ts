import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import * as AiAssistantActions from './ai-assistant.actions';
import { selectIsPanelOpen, selectThreadId } from './ai-assistant.selectors';

@Injectable({ providedIn: 'root' })
export class AiAssistantFacade {
  private readonly store = inject(Store);

  readonly isPanelOpen = toSignal(
    this.store.select(selectIsPanelOpen),
    { initialValue: false }
  );

  readonly threadId = toSignal(
    this.store.select(selectThreadId),
    { initialValue: null }
  );

  openPanel(): void {
    this.store.dispatch(AiAssistantActions.openAiPanel());
  }

  closePanel(): void {
    this.store.dispatch(AiAssistantActions.closeAiPanel());
  }

  setThreadId(threadId: string | null): void {
    this.store.dispatch(AiAssistantActions.setThreadId({ threadId }));
  }
}
