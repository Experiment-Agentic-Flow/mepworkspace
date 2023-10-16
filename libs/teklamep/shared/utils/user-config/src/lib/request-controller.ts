/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';


declare global {
  interface Window {
    chrome: {
      webview: {
        postMessage: (message: any) => void;
      };
    };
  }
}
// When making changes on this class, make sure they are synced with the controllers from the client project.
@Injectable({
  providedIn: 'root',
})
export class RequestController {
  constructor(private readonly messageHandler: DotNetRequestMessageService) { }

  /**
   * Closes window
   */
  public closeWindow() {
    this.messageHandler.sendRequest('close');
  }

  /**
   * Place
   */
  public place(serializedObject: string) {
    window.chrome.webview.postMessage(serializedObject);
    this.messageHandler.sendRequest('returnSerializedObject', { serializedString: serializedObject }); //'serializedString' is the exact variable name from backend
  }
}
