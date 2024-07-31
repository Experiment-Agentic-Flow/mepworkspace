/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

//import { DotNetRequestMessageService } from '@calculationworkspace/web-browser-bridge';
import { TransferStatus } from '../models/transfer-status.model';
import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { from, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ClientController {
  constructor(private messageHandler: DotNetRequestMessageService) {}

  public getTransferStatus(): Observable<TransferStatus> {
    return from<Promise<TransferStatus>>(this.messageHandler.sendRequestAsync('GetTransferStatus'));
  }

  public getSessionId(): Observable<string> {
    return from<Promise<string>>(this.messageHandler.sendRequestAsync('GetSessionId'));
  }

  public applyModel(): Observable<void> {
    return from<Promise<void>>(this.messageHandler.sendRequestAsync('OnApplyResultCommand'));
  }

  public isAvailable(): boolean {
    return this.messageHandler.messageHandlerAvailable();
  }
}
