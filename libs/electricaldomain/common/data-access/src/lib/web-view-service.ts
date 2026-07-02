import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebViewService {

  public webViewMessage = new Subject<WebViewMessage>();

  constructor() {
    // Verify CEF is available
    const cefAvailable = !!(window?.chrome?.webview || window?.cefSharp);
    console.log('[WEBVIEW-SERVICE] ✅ Initialized', { cefAvailable });
    if (!cefAvailable) {
      console.warn('[WEBVIEW-SERVICE] ⚠️ CEF not detected! window.chrome.webview:', !!window?.chrome?.webview, 'window.cefSharp:', !!window?.cefSharp);
    }

    document?.addEventListener('messageReceiveEvent', event => {
      let customEvent = event as CustomEvent;
      let messageData = customEvent?.detail as WebViewMessage;
      if (messageData !== null && messageData !== undefined) {
        console.log('[WEBVIEW-SERVICE] 📥 Received message from CEF:', messageData.type);
        this.webViewMessage.next(messageData);
      } else {
        console.warn('[WEBVIEW-SERVICE] ⚠️ Received invalid message event:', event);
      }
    });
    console.log('[WEBVIEW-SERVICE] ✅ Listening for messageReceiveEvent');
  }

  public postMessage(message: WebViewMessage) {
    console.log('[WEBVIEW-SERVICE] 📤 Posting message to CEF:', message.type);
    
    let sent = false;
    
    if (window?.chrome?.webview?.postMessage) {
      console.log('[WEBVIEW-SERVICE] Using window.chrome.webview API');
      window.chrome.webview.postMessage(message);
      sent = true;
    } 
    else if (window?.cefSharp?.postMessage) {
      console.log('[WEBVIEW-SERVICE] Using window.cefSharp API');
      window.cefSharp.postMessage(message);
      sent = true;
    }
    
    if (!sent) {
      console.error('[WEBVIEW-SERVICE] ❌ No CEF API available! Neither window.chrome.webview nor window.cefSharp exist.');
      console.log('[WEBVIEW-SERVICE] Available globals:', { 
        hasChrome: !!window?.chrome,
        hasCefSharp: !!window?.cefSharp 
      });
    } else {
      console.log('[WEBVIEW-SERVICE] ✅ Message posted successfully');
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

export interface WebViewMessage{
  type: string;
  data: any;
}

export interface ClientAppInfo{
  AppName: string;
  AppVersion: string;
}