/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { WindowManagerService } from '../common/window-manager.service';
import { MessageHandler } from '../common/message-handler';
import { RequestMessageService } from '../common/request-message.service';

@Injectable({
  providedIn: 'root'
})
export class DotNetRequestMessageService extends RequestMessageService {
  protected messageHandler: MessageHandler;

  constructor(windowManager: WindowManagerService) {
    super();
    this.messageHandler = windowManager.getDotNetMessageHandler();
  }
}
