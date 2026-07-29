import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WebViewService {
  public webViewMessage = new Subject<WebViewMessage>();

  constructor() {
    document?.addEventListener('messageReceiveEvent', (event) => {
      let customEvent = event as CustomEvent;
      let messageData = customEvent?.detail as WebViewMessage;
      if (messageData !== null && messageData !== undefined) {
        this.webViewMessage.next(messageData);
      }
    });
  }

  public postMessage(message: WebViewMessage) {
    if (window?.chrome?.webview?.postMessage) {
      window.chrome.webview.postMessage(message);
    }

    if (window?.cefSharp?.postMessage) {
      window.cefSharp.postMessage(message);
    }
  }
}

// add chrome to the Window context so typescript stops complaining
declare global {
  interface Window {
    chrome: any;
    cefSharp: any;
  }
}

export interface WebViewMessage {
  type: string;
  data: any;
}

export interface ClientAppInfo {
  AppName: string;
  AppVersion: string;
}
