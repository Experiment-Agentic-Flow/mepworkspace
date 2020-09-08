/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { MessageHandler } from './message-handler';

@Injectable({
  providedIn: 'root'
})
export class WindowManagerService {

  constructor() { }

  /**
   * @internal
   * Registers the MessageHandler to the window.
   */
  public registerMessageHandler(messageHandler: MessageHandler) {
    (window as any).messageHandler = messageHandler;
  }

  /**
   * @internal
   * Gets the dotnetmessagehandler (communication from JS->DotNet) from window.external
   */
  public getDotNetMessageHandler(): MessageHandler {
    const externalWindow = (window as any).external;
    if (!externalWindow || (!externalWindow.SendDotNetRequest && !externalWindow.sendDotNetRequest)) {
      console.error('External DotNetRequest message handler can\'t be found on window.');
      return null;
    }

    if (externalWindow.SendDotNetRequest) {
      // Essential Objects
      return { sendRequest: externalWindow.SendDotNetRequest };
    }

    // CEFSharp
    return { sendRequest: externalWindow.sendDotNetRequest };
  }

  /**
   * @internal
   * Gets the getJSMessageHandler (communication from JS->DotNet) from window.external
   */
  public getJsMessageHandler(): MessageHandler {
    const externalWindow = (window as any).external;
    if (!externalWindow || (!externalWindow.SendJsRequest && !externalWindow.sendJsRequest)) {
      console.error('External DotNetRequest message handler can\'t be found on window.');
      return null;
    }

    if (externalWindow.SendJsRequest) {
      // Essential Objects
      return { sendRequest: externalWindow.SendJsRequest };
    }

    // CEFSharp
    return { sendRequest: externalWindow.sendJsRequest };
  }
}
