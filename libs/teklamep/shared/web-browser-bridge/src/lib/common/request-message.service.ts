/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { MessageHandler } from './message-handler';

@Injectable({
  providedIn: 'root'
})
export abstract class RequestMessageService {
  protected abstract messageHandler: MessageHandler;

  /**
   * Sends a request from JS to .NET or Vice Versa
   * @param method The name of the method to send the request to
   * @param params the parameters to pass with the request
   */
  public sendRequest(method: string, params: any = {}): any {
    if (!this.messageHandler) {
        return null;
    }
    const request = this.createRequest(method, params);

    const response = this.messageHandler.sendRequest(request);
    const result = this.parseResponse(response);

    return result;
  }

  private parseResponse(response: string): any {
    const responseObject = JSON.parse(response);

    if (responseObject.error) {
      console.error(responseObject.error.message, responseObject);
      return null;
    }

    return responseObject.result;
  }

  private createRequest(method: string, params: any): string {
    const request = { jsonrpc: '2.0', method, params };
    const jsonRequestString: string = JSON.stringify(request);

    return jsonRequestString;
  }



}
