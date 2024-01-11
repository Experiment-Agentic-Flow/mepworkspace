/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store } from "@ngrx/store";
import { ToolbeltFacade } from "./toolbelt-facade";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { sendPopupRoutingAction } from "../toolbelt.actions";
import { of } from "rxjs";
import { BackendService } from "../../../../../utils/src";

describe('ToolbeltFacade', () => {
    let facade: ToolbeltFacade;
    let store: Store;
    let backendService: BackendService;
    store = {} as Store;
    store.dispatch = jest.fn();
    let messageHandler: DotNetRequestMessageService;
    messageHandler = {} as DotNetRequestMessageService;
    messageHandler.sendRequest = jest.fn().mockReturnValue(of('response'));
  
    beforeEach(() => {
      backendService = {} as BackendService;
      backendService.onShowWindow = jest.fn(() => of(true));
      facade = new ToolbeltFacade(store, messageHandler, backendService);
    });

    it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
      const itemName = 'testItem';
      const width = 100;
      const height = 100;
      const dispatchSpy = jest.spyOn(store, 'dispatch');
  
      facade.sendPopupRoutingAction(itemName, width, height);
  
      expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
    });

    it('should dispatch show window when is called', () => {
      const spy = jest.spyOn(backendService, 'onShowWindow');
      facade.showWindow();
      expect(spy).toHaveBeenCalled();
    });
  
    it('should call sendRequest on messageHandler when sendRequest is called', () => {
      const message = 'testMessage';
      const sendRequestSpy = jest.spyOn(messageHandler, 'sendRequest').mockReturnValue(of('response'));
  
      const result = facade.sendRequest(message);
  
      expect(sendRequestSpy).toHaveBeenCalledWith(message);
      result.subscribe(response => {
        expect(response).toBe('response');
      });
    });
  });