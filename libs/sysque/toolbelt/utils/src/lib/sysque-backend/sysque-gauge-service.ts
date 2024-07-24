/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Injectable({
  providedIn: 'root',
})

/**
 * Represents a service for handling SysQue Gauge events.
 */
export class SysQueGaugeService {
  public fittingList: Item[] = [];

  /**
   * Creates an instance of SysQueGaugeService.
   * @param messageHandler The message handler service for sending requests.
   */
  constructor(public messageHandler: DotNetRequestMessageService) {}

  /**
   * Closes the window.
   */
  public closeWindow(): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.OnCloseWindow);
  }

  /**
   * Applies the gauge value.
   * @returns A promise that resolves to an array of items.
   */
  public applyGaugeValue(): Promise<Item[]> {
    return this.messageHandler.sendRequestAsync(GlobalConstants.ApplyGaugeValue);
  }

  /**
   * Rotates the SysQue connect.
   * @param angle The angle to rotate.
   */
  public rotateSysQueConnect(angle: string) {
    this.messageHandler.sendRequestAsync(GlobalConstants.RotateSysQueConnect, [angle]);
  }

  /**
   * Initializes the SysQue gauge.
   */
  public initializeSysQueGauge() {
    this.messageHandler.sendRequestAsync(GlobalConstants.InitializeSysQueGauge);
  }
}
