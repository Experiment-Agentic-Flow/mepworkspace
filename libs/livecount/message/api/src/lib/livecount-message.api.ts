import { Signal } from '@angular/core';

export abstract class LiveCountMessageApi {
  abstract disconnected: Signal<boolean>;

  /**
   * Enables {@link https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/javascript/webview#methods|WebView protocol}.
   * Replaces default protocol, SignalR (LC Message service).
   */
  abstract useWebView(): void;

  abstract setLoginStabilized(stabilized: boolean): void;
}
