import { computed, effect, signal, Signal } from '@angular/core';
import { lcMessageProtocol, livecountUrl } from './studio-env';

const livecountMessage_api_value = 'livecount-message';

export class LiveCountIframeApi {
  private readonly _ready = signal(false);
  readonly ready = computed(() => this._ready());

  constructor(private readonly livecountWindow: Signal<Window | undefined>) {
    const fn = (event: MessageEvent<unknown>): void => {
      if (
        event.origin === livecountUrl() &&
        typeof event.data === 'object' &&
        event.data &&
        'api' in event.data &&
        event.data.api === livecountMessage_api_value &&
        'message' in event.data &&
        typeof event.data.message === 'object' &&
        event.data.message &&
        'action' in event.data.message
      ) {
        if (event.data.message.action === 'connectionReady') {
          this._ready.set(true);
        }
      }
    };

    effect(() => {
      if (lcMessageProtocol() === 'WebView / iframe') {
        window.addEventListener('message', fn);
      } else {
        this._ready.set(false);
        window.removeEventListener('message', fn);
      }
    });
  }

  sendMessage(message: { action: string; actionParams: any }) {
    this.livecountWindow()?.postMessage(
      { api: livecountMessage_api_value, message: JSON.stringify(message) },
      livecountUrl()
    );
  }
}
