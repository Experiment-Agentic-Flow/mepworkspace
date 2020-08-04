/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ReceiveMessageHandler } from './receive-message-handler';
import { JsMessageService } from './js-message.service';
import { JSRequestMessageService } from './js-request-message.service';
import { WindowManagerService } from '../common/window-manager.service';

describe('ReceiveMessageHandler', () => {
    let service: ReceiveMessageHandler;
    beforeEach(() => {
      TestBed.configureTestingModule({});
      service = TestBed.get(ReceiveMessageHandler);
    });

    afterEach(() => {
      TestBed.resetTestingModule();
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('sendRequest', () => {
      const jsonMessageService: JsMessageService =  (service as any).jsMessageService;
      spyOn(jsonMessageService, 'handleRequest').and.callFake(() => {} );
      const jsRequestMessageService: JSRequestMessageService = (service as any).jsRequestMessageService;
      spyOn(jsRequestMessageService, 'sendRequest').and.callFake(() => {} );

      const expectedRequest = '{"jsonrpc":"2.0"}';
      // Send request
      const result = service.sendRequest(expectedRequest);
      expect(jsonMessageService.handleRequest).toHaveBeenCalled();
      expect(jsRequestMessageService.sendRequest).toHaveBeenCalled();
    });

    it('sendRequest should call OnErrorRecieved when sendRequest throwsException', () => {
      const jsonMessageService: JsMessageService =  (service as any).jsMessageService;
      spyOn(jsonMessageService, 'handleRequest').and.throwError('Error');
      const jsRequestMessageService: JSRequestMessageService = (service as any).jsRequestMessageService;
      spyOn(jsRequestMessageService, 'sendRequest').and.callFake(() => {});

      const expectedRequest = '{"jsonrpc":"2.0", "id": 1}';
      // Send request
      const result = service.sendRequest(expectedRequest);
      expect(jsonMessageService.handleRequest).toHaveBeenCalled();
      expect(jsRequestMessageService.sendRequest).toHaveBeenCalledWith('OnErrorReceived', [ 1, 'Error' ]);
    });

    it('registerController', () => {
      const windowManager: WindowManagerService =  (service as any).windowManager;
      spyOn(windowManager, 'registerMessageHandler').and.callFake(() => {} );
      const jsonMessageService: JsMessageService =  (service as any).jsMessageService;
      spyOn(jsonMessageService, 'registerController').and.callFake(() => {} );

      // Send request
      const result = service.registerController(null);
      expect(windowManager.registerMessageHandler).toHaveBeenCalled();
      expect(jsonMessageService.registerController).toHaveBeenCalled();
    });
});
