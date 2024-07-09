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

  public async getTransferStatus(): Promise<TransferStatus> {
    return await this.messageHandler.sendRequestAsync('GetTransferStatus');
  }

  public async getSessionId(): Promise<string> {
    return await this.messageHandler.sendRequestAsync('GetSessionId');
  }

  public async applyModel(): Promise<void> {
    await this.messageHandler.sendRequestAsync('OnApplyResultCommand');
  }

  public isAvailable(): boolean {
    return this.messageHandler.messageHandlerAvailable();
  }
}
