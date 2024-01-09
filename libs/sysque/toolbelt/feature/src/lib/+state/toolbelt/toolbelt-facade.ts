import { Injectable } from '@angular/core';
import { IToolbeltFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Store } from '@ngrx/store';
import { sendPopupRoutingAction } from '../toolbelt.actions';

@Injectable({ providedIn: 'root' })
export class ToolbeltFacade implements IToolbeltFacade {
  constructor(public store: Store, public messageHandler: DotNetRequestMessageService) {}
  
  sendPopupRoutingAction(itemName: any, width: number, height: number) {
    this.store.dispatch(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  }

  sendRequest(message: string) {
    return this.messageHandler.sendRequest(message);
  }
}
