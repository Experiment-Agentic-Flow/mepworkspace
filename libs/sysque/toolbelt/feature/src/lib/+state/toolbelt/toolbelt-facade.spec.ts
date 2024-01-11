/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store } from "@ngrx/store";
import { ToolbeltFacade } from "./toolbelt-facade";
import { sendPopupRoutingAction } from "../toolbelt.actions";
import { of } from "rxjs";
import { BackendService } from "../../../../../utils/src";

describe('ToolbeltFacade', () => {
    let facade: ToolbeltFacade;
    let store: Store;
    let backendService: BackendService;
    store = {} as Store;
    store.dispatch = jest.fn();
   
    beforeEach(() => {
      backendService = {
        messageHandler: { sendRequest: jest.fn() },
        onShowWindow: jest.fn(() => of(true))
      } as unknown as BackendService;
      facade = new ToolbeltFacade(store, backendService);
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
  
    it('should call sendRequest on messageHandler with the correct message', () => {
      const message = 'testMessage';
      const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of('response'));

      const result = facade.sendRequest(message);

      expect(sendRequestSpy).toHaveBeenCalledWith(message);
      result.subscribe(response => {
        expect(response).toBe('response');
      });
    });
  });