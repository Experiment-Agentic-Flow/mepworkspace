/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { MessageHandler } from '../common/message-handler';
import { JsonRequest } from './json-request';
import { JSRequestMessageService } from './js-request-message.service';
import { JsMessageService } from './js-message.service';
import { WindowManagerService } from '../common/window-manager.service';

@Injectable({
  providedIn: 'root'
})
export class ReceiveMessageHandler implements MessageHandler {

  constructor(private readonly jsRequestMessageService: JSRequestMessageService, private readonly jsMessageService: JsMessageService, private readonly windowManager: WindowManagerService) { }

  /**
   * Registers provided controller to the Browser object, so it can be acced by .NET
   * @param controller the controller to register
   */
  public registerController(controller: any): void {
    // Register message handler
    this.windowManager.registerMessageHandler(this);
    // Register the controller
    this.jsMessageService.registerController(controller);
  }

  /**
   * @internal
   * sendRequest method to be invoked from external. Handles the request and send the result back to .NET
   * @param message the message to handle
   */
  public sendRequest(message: string): string {
    // Take the request
    const request: JsonRequest = JSON.parse(message);
    try {
      // handle request
      const result = this.jsMessageService.handleRequest(request);
      // Send result back to dot net
      this.jsRequestMessageService.sendRequest('OnResultReceived', [request.id, result]);
    } catch (error) {
      // When an error occurs we need to send the error message back
      this.jsRequestMessageService.sendRequest('OnErrorReceived', [request.id, error.message]);
    }

    return null;
  }
}
