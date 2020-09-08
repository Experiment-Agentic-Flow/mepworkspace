/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DotNetRequestMessageService } from './dot-net-request-message.service';
import { WindowManagerService } from '../common/window-manager.service';
import { MessageHandler } from '../common/message-handler';

describe('DotNetRequestMessageService', () => {

  const parameters = [
    { sendRequestParams: {} , expectedParams: '{}'},
    { sendRequestParams: {paramA: 1}, expectedParams: '{"paramA":1}'},
    { sendRequestParams: [1, 2], expectedParams: '[1,2]'},
  ];

  it('sendRequest should send request', () => {
    parameters.forEach((parameter) => {
      // Arrange
      const windowManager = new WindowManagerService();
      const messageHandler: MessageHandler = new MessageHandlerMock();
      spyOn(windowManager, 'getDotNetMessageHandler').and.returnValue(messageHandler);
      const messageService = new DotNetRequestMessageService(windowManager);

      const expectedString = 'This Should Be Returned';
      const expectedRequest = '{"jsonrpc":"2.0","method":"test","params":' + parameter.expectedParams + '}';
      spyOn(messageHandler, 'sendRequest').and.returnValue('{"jsonrpc": "2.0", "result": "' + expectedString + '", "id": "2"}');

      // Act
      const response = messageService.sendRequest('test', parameter.sendRequestParams);

      // Assert
      expect(response).toBe(expectedString);
      expect(messageHandler.sendRequest).toHaveBeenCalledWith(expectedRequest);
    });
  });

  it('sendRequest should return null with empty windowManager request', () => {
    // Arrange
    const windowManager = new WindowManagerService();
    spyOn(windowManager, 'getDotNetMessageHandler').and.returnValue(null);
    const messageService = new DotNetRequestMessageService(windowManager);

    // Act
    const response = messageService.sendRequest('test', [1]);

    // Assert
    expect(response).toBe(null);
  });

  it('sendRequest should return null when response contains error object', () => {
    // Arrange
    const windowManager = new WindowManagerService();
    const messageHandler: MessageHandler = new MessageHandlerMock();
    spyOn(windowManager, 'getDotNetMessageHandler').and.returnValue(messageHandler);
    const messageService = new DotNetRequestMessageService(windowManager);

    const errorString = 'Error!';
    spyOn(console, 'error');
    spyOn(messageHandler, 'sendRequest').and.returnValue('{"jsonrpc": "2.0", "error": { "message":"' + errorString + '"}, "id": "2"}');

    // Act
    const response = messageService.sendRequest('test', [1]);

    // Assert
    expect(response).toBe(null);
    expect(console.error).toHaveBeenCalledWith(errorString, {jsonrpc: '2.0', error: { message: errorString }, id: '2'});
  });

  class MessageHandlerMock implements MessageHandler {
    sendRequest(message: string): string {
      throw new Error('Method not implemented.');
    }
  }

});
