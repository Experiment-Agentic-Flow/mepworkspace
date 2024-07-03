import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebViewService {

  private secret = "8In6r3wRrEidNYYDif6MYA";
  public webViewMessage = new Subject<WebViewMessage>();

  constructor() {
    window?.chrome?.webview?.addEventListener('message', (event: { data: any; origin: any; }) => {
      if (event.origin === this.secret) {
        let messageData = event.data as WebViewMessage;
        if (messageData !== null && messageData !== undefined) {
          this.webViewMessage.next(messageData);
        }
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
    window?.chrome?.webview?.postMessage(message, this.secret);
    window.cefSharp?.postMessage(message, this.secret);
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
