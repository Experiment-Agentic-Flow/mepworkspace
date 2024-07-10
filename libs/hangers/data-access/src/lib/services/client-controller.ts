/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

//import { DotNetRequestMessageService } from '@calculationworkspace/web-browser-bridge';
import { TransferStatus } from '../models/transfer-status.model';
import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Injectable({ providedIn: 'root' })
export class ClientController {
  constructor(private messageHandler: DotNetRequestMessageService) {}

  public getTransferStatus(): TransferStatus {
    return this.messageHandler.sendRequest('GetTransferStatus');
  }

  public getSessionId(): string {
    return this.messageHandler.sendRequest('GetSessionId');
  }

  public applyModel(): void {
    this.messageHandler.sendRequest('OnApplyResultCommand');
  }

  public isAvailable(): boolean {
    return this.messageHandler.messageHandlerAvailable();
  }
}
