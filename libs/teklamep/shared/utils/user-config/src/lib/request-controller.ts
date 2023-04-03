/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

// When making changes on this class, make sure they are synced with the controllers from the client project.
@Injectable({
  providedIn: 'root',
})
export class RequestController {
  constructor(private readonly messageHandler: DotNetRequestMessageService) {}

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
    this.messageHandler.sendRequest('returnSerializedObject', { serializedString: serializedObject }); //'serializedString' is the exact variable name from backend
  }
}
