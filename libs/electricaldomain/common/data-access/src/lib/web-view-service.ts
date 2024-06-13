import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebViewService {

  public webViewMessage = new Subject<WebViewMessage>();

  constructor() {
    window?.chrome?.webview?.addEventListener('message', (event: { data: any; }) => {
        let messageData = event.data as WebViewMessage;
        if (messageData !== null && messageData !== undefined)
        {
          this.webViewMessage.next(messageData);
        }
    });
    document?.addEventListener('messageReceiveEvent', event => {
      let customEvent = event as CustomEvent;
      let messageData = customEvent?.detail as WebViewMessage;
      if (messageData !== null && messageData !== undefined)
      {
        this.webViewMessage.next(messageData);
      }
    });
  }

  public postMessage(message: WebViewMessage) {
    window?.chrome?.webview?.postMessage(message);
    window.cefSharp?.postMessage(message);
  }
}

// add chrome to the Window context so typescript stops complaining
declare global {
  interface Window {
    chrome: any;
    cefSharp: any;
  }
}

export interface WebViewMessage{
  type: string;
  data: any;
}
