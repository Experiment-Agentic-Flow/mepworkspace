/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IToolbeltFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import { Store } from '@ngrx/store';
import { sendPopupRoutingAction } from '../toolbelt.actions';
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';

@Injectable({ providedIn: 'root' })
export class ToolbeltFacade implements IToolbeltFacade {
  constructor(public store: Store, public backendService:BackendService) {}
  
  sendPopupRoutingAction(itemName: any, width: number, height: number) {
    this.store.dispatch(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  }

  sendRequest(message: string) {
    return this.backendService.messageHandler.sendRequest(message);
  }

  showWindow() {
      this.backendService.onShowWindow();
  }
}
