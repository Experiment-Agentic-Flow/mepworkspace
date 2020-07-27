/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@hcworkspace/teklamep/shared/web-browser-bridge';

@Injectable({
  providedIn: 'root'
})
export class SystemManagerRequestController {
  constructor(private messageHandler: DotNetRequestMessageService) {}

  public getSystemProperties(): string {
    return this.messageHandler.sendRequest('getSystemProperties');
  }
}
