import { Injectable, computed, signal } from '@angular/core';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';

@Injectable({
  providedIn: 'root',
})
export class ApiMessagesFacade {
  private readonly messagesSignal = signal<ApiMessage[]>([]);

  readonly messages = computed(() => this.messagesSignal());

  publish(message: ApiMessage): void {
    this.messagesSignal.update((messages) => [...messages, message]);
  }

  dismiss(id: string): void {
    this.messagesSignal.update((messages) => messages.filter((message) => message.id !== id));
  }

  clear(): void {
    this.messagesSignal.set([]);
  }

  hasDedupeKey(dedupeKey: string): boolean {
    return this.messagesSignal().some((message) => message.options?.dedupeKey === dedupeKey);
  }
}
