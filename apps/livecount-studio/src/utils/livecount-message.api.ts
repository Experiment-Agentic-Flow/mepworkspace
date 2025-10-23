import { computed, Signal } from '@angular/core';
import { LiveCountIframeApi } from './livecount-message.iframe.api';
import { LiveCountSignalrApi } from './livecount-message.signalr.api';
import { lcMessageProtocol } from './studio-env';

export class LiveCountMessageApi {
  readonly signalrApi = new LiveCountSignalrApi();

  readonly iframeApi: LiveCountIframeApi;

  constructor(livecountWindow: Signal<Window | undefined>) {
    this.iframeApi = new LiveCountIframeApi(livecountWindow);
  }

  readonly ready = computed(() => {
    if (lcMessageProtocol() === 'SignalR') {
      return this.signalrApi.ready();
    } else {
      return this.iframeApi.ready();
    }
  });

  sendMessage(message: { action: string; actionParams: any }) {
    if (lcMessageProtocol() === 'SignalR') {
      return this.signalrApi.sendSignalRMessage(message);
    } else {
      return this.iframeApi.sendMessage(message);
    }
  }
}
