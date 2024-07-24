/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { SysQueGaugeReturnCodes } from '../models/sysque-gauge-return-codes';

export class SysQueGaugeReceiveController {
  constructor(private localStorageService: LocalStorageService) {}

  public SysQueConnectResult(response: SysQueGaugeReturnCodes): void {
    this.localStorageService.updateDispatchLocalStorage("sysQueConnectResult", {response});
  }

  
}