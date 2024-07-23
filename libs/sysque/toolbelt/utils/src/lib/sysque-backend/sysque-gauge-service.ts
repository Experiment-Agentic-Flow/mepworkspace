/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GlobalConstants } from '@hcworkspace/sysque/toolbelt/feature';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Injectable({
  providedIn: 'root',
})

/**
 * Represents a service for handling SysQue Gauge events.
 */
export class SysQueGaugeService {
  constructor(public messageHandler: DotNetRequestMessageService) {}

  public closeWindow(): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.OnCloseWindow);
  }
  public applyGaugeValue(): Promise<Item[]> {
    return this.messageHandler.sendRequestAsync(GlobalConstants.ApplyGaugeValue);
  }
  public rotateSysQueConnect(angle: string) {
    this.messageHandler.sendRequestAsync(GlobalConstants.RotateSysQueConnect, [angle]);
  }
  public initializeSysQueGauge() {
    this.messageHandler.sendRequestAsync(GlobalConstants.InitializeSysQueGauge);
  }
}
