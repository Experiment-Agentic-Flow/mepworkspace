/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

//import { DotNetRequestMessageService } from '@calculationworkspace/web-browser-bridge';
import { TransferStatus } from '../models/transfer-status.model';
import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from 'web-browser-bridge';

@Injectable({ providedIn: 'root' })
export class ClientController {
  constructor(private messageHandler: DotNetRequestMessageService) {
  }

  public getTransferStatus(): TransferStatus {
    return this.messageHandler.sendRequest('GetTransferStatus');
  }

  // public applyModel(): void {
  //   // this.messageHandler.sendRequest('ApplyModel');
  // }

  // public prepareControlCalculation(): void {
  //   // this.messageHandler.sendRequest('PrepareControlCalculation');
  // }

  public getSessionId(): string {
    return this.messageHandler.sendRequest('GetSessionId');
    //return null;
  }

  // public cancelApplyModel(): void {
  //   // this.messageHandler.sendRequest('CancelApplyModel');
  // }

  // public cancelUpload(): void {
  //   //  this.messageHandler.sendRequest('CancelUpload');
  // }

  public isAvailable(): boolean {
    return this.messageHandler.messageHandlerAvailable();
  }
}
