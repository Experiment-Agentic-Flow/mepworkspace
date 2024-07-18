/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

export class SysQueGaugeReceiveController {
  constructor(private localStorageService: LocalStorageService) {}

  public SendSysQueConnectFittings(response: any): void {
    this.localStorageService.updateDispatchLocalStorage("sysQueConnectFittings", {response});
  }

  
}