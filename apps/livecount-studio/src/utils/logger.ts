import { signal, computed } from '@angular/core';

export class Logger {
  private readonly _content = signal('');
  readonly content = computed(() => this._content());

  log(message: string) {
    this._content.update((content) => `[${new Date().toLocaleTimeString()}] ${message}\n\n${content}`);
  }
}
