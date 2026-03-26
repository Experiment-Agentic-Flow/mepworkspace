import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { LC_MESSAGE_HUB_NAME, LC_MESSAGE_URI } from '@hcworkspace/livecount/message/tokens';
import { createSignalRHub, findHub, hubNotFound, ISignalRHub } from '@hcworkspace/livecount/signalr/data-access';
import { windowLocationIsLogin } from '@hcworkspace/livecount/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { Store } from '@ngrx/store';
import * as LiveCountMessageActions from './+state/livecount-message.actions';
import { LiveCountMessageHandler } from './+state/livecount-message.handler';
import { ReceivedLiveCountMessage, SentLiveCountMessage } from './+state/models/livecount-messages';

export const ngrxSignalr = {
  findHub,
};

type LcMessageHandlerDispose = () => void;
type LcMessageProtocol = {
  sendMessage: (message: SentLiveCountMessage) => void;
  addMessageHandler: () => LcMessageHandlerDispose;
};

export const livecountMessage_api_value = 'livecount-message';
export const webviewMessageEnabled_storageKey = 'livecount-message_webview-enabled';

@Injectable({ providedIn: 'root' })
export class LcMessageProtocolProvider {
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly lcMessageUri = inject(LC_MESSAGE_URI);
  private readonly store = inject(Store);
  private readonly livecountMessageHandler = inject(LiveCountMessageHandler);
  private readonly logger = inject(Logger);
  private readonly sessionStorage = inject(SessionStorageService);

  readonly webViewMessageEnabled = signal(
    windowLocationIsLogin() ? false : this.sessionStorage.get(webviewMessageEnabled_storageKey) === 'true'
  );

  readonly protocol = computed<LcMessageProtocol>(() => {
    return this.webViewMessageEnabled() ? this.getWebViewProtocol() : this.getSignalrProtocol();
  });

  constructor() {
    effect(() => {
      // saving value in session storage so that it's retained on page reloads
      this.sessionStorage.set(webviewMessageEnabled_storageKey, this.webViewMessageEnabled() ? 'true' : 'false');
    });
  }

  private getSignalrProtocol(): LcMessageProtocol {
    return {
      sendMessage: (message) => {
        const hub = ngrxSignalr.findHub(LC_MESSAGE_HUB_NAME, this.lcMessageUri);
        if (!hub) {
          this.store.dispatch(hubNotFound({ hubName: LC_MESSAGE_HUB_NAME, url: this.lcMessageUri }));
          return;
        }

        hub.send('SendMessageToUser', this.authenticateApi.userId(), JSON.stringify(message));

        this.logger.debug('%c Sent LC SignalR message', 'background: #222; color: cyan', message);
      },
      addMessageHandler: () => {
        const hub = {
          hubName: LC_MESSAGE_HUB_NAME,
          url: this.lcMessageUri,
        } as ISignalRHub;

        // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in effects
        this.store.dispatch(createSignalRHub(hub));

        return () => {
          const hub = ngrxSignalr.findHub(LC_MESSAGE_HUB_NAME, this.lcMessageUri);
          if (!hub) {
            this.store.dispatch(hubNotFound({ hubName: LC_MESSAGE_HUB_NAME, url: this.lcMessageUri }));
            return;
          }

          hub.stop();
        };
      },
    };
  }

  private getWebViewProtocol(): LcMessageProtocol {
    // fallback to iframe for testing with LiveCount Studio
    const webview = this.getWebView() || this.getIframe();

    return {
      sendMessage: (message) => {
        webview.postMessage({ api: livecountMessage_api_value, message });
        this.logger.debug('%c Sent LC WebView message', 'background: #222; color: cyan', message);
      },
      addMessageHandler: () => {
        const fn = (ev) => {
          if (
            'data' in ev &&
            typeof ev.data === 'object' &&
            'api' in ev.data &&
            ev.data.api === livecountMessage_api_value &&
            'message' in ev.data
          ) {
            this.logger.debug('%c Handling LC WebView message', 'background: #222; color: pink', ev.data.message);
            const message = JSON.parse(ev.data.message) as ReceivedLiveCountMessage;
            this.livecountMessageHandler.handle(message);
          }
        };
        webview.addEventListener('message', fn);

        this.store.dispatch(LiveCountMessageActions.ready());

        return () => {
          webview.removeEventListener('message', fn);
        };
      },
    };
  }

  private getWebView() {
    // https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/javascript/webview#methods

    if (
      'chrome' in window &&
      typeof window.chrome === 'object' &&
      'webview' in window.chrome &&
      typeof window.chrome.webview === 'object' &&
      'postMessage' in window.chrome.webview &&
      typeof window.chrome.webview.postMessage === 'function' &&
      'addEventListener' in window.chrome.webview &&
      typeof window.chrome.webview.addEventListener === 'function' &&
      'removeEventListener' in window.chrome.webview &&
      typeof window.chrome.webview.removeEventListener === 'function'
    ) {
      return {
        postMessage: window.chrome.webview.postMessage.bind(window.chrome.webview) as (message: any) => void,
        addEventListener: window.chrome.webview.addEventListener.bind(window.chrome.webview) as (
          type: string,
          listener: EventListenerOrEventListenerObject,
          options?: boolean | AddEventListenerOptions
        ) => void,
        removeEventListener: window.chrome.webview.removeEventListener.bind(window.chrome.webview) as (
          type: string,
          listener: EventListenerOrEventListenerObject,
          options?: boolean | EventListenerOptions
        ) => void,
      };
    }
    return undefined;
  }

  private getIframe() {
    return {
      postMessage: (message) => {
        window.parent.postMessage(message, 'http://localhost:4301');
        window.parent.postMessage(message, 'https://dev-livecount-studio.mepdevelopment.net');
      },
      addEventListener: window.addEventListener.bind(window) as Window['addEventListener'],
      removeEventListener: window.removeEventListener.bind(window) as Window['removeEventListener'],
    };
  }
}
