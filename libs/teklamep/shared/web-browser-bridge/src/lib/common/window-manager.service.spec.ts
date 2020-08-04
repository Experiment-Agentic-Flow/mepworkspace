/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { WindowManagerService } from './window-manager.service';
import { MessageHandler } from './message-handler';

describe('WindowManagerService', () => {

  it('getDotNetMessageHandler should return messagehandler when cefsharp sendDotNetRequest is attached to window.External', () => {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = new MessageHandlerMock();
    spyOn(expected, 'sendRequest');
    spyOnProperty(window, 'external').and.returnValue({sendDotNetRequest: expected.sendRequest});

    // Act
    const actual = windowManager.getDotNetMessageHandler();

    // Assert
    expect(actual.sendRequest).toBe(expected.sendRequest);
  });

  it('getDotNetMessageHandler should return messagehandler when EO sendDotNetRequest is attached to window.External', () => {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = new MessageHandlerMock();
    spyOn(expected, 'sendRequest');
    spyOnProperty(window, 'external').and.returnValue({SendDotNetRequest: expected.sendRequest});

    // Act
    const actual = windowManager.getDotNetMessageHandler();

    // Assert
    expect(actual.sendRequest).toBe(expected.sendRequest);
  });

  it('getDotNetMessageHandler should return null with null sendDotNetRequest', () => {
   TestHelper.runNullDotNetMessageHandlerTest({sendDotNetRequest: null});
  });

  it('getDotNetMessageHandler should return null with null SendDotNetRequest', () => {
    TestHelper.runNullDotNetMessageHandlerTest({SendDotNetRequest: null});
   });

  it('getDotNetMessageHandler should return null with null external', () => {
    TestHelper.runNullDotNetMessageHandlerTest(null);
  });

  it('getJSMessageHandler should return messagehandler when cefsharp sendJsRequest is attached to window.External', () => {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = new MessageHandlerMock();
    spyOn(expected, 'sendRequest');
    spyOnProperty(window, 'external').and.returnValue({sendJsRequest: expected.sendRequest});

    // Act
    const actual = windowManager.getJsMessageHandler();

    // Assert
    expect(actual.sendRequest).toBe(expected.sendRequest);
  });

  it('getJSMessageHandler should return messagehandler when EO sendJsRequest is attached to window.External', () => {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = new MessageHandlerMock();
    spyOn(expected, 'sendRequest');
    spyOnProperty(window, 'external').and.returnValue({SendJsRequest: expected.sendRequest});

    // Act
    const actual = windowManager.getJsMessageHandler();

    // Assert
    expect(actual.sendRequest).toBe(expected.sendRequest);
  });


  it('getJSMessageHandler should return null with null sendJSRequest', () => {
    TestHelper.runNullDotNetMessageHandlerTest({sendDotNetRequest: null});
  });

  it('getJSMessageHandler should return null with null SendJSRequest', () => {
     TestHelper.runNullDotNetMessageHandlerTest({SendDotNetRequest: null});
  });

  it('getJSMessageHandler should return null with null external', () => {
     TestHelper.runNullDotNetMessageHandlerTest(null);
  });

  it('registerMessageHandler should register to messageHandler', () => {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = new MessageHandlerMock();
    spyOnProperty(window, 'external').and.returnValue({SendJsRequest: expected.sendRequest});

    // Act
    windowManager.registerMessageHandler(expected);

    // Assert
    expect((window as any).messageHandler).toBe(expected);
 });

});
class TestHelper {
  static runNullDotNetMessageHandlerTest(parameter: any) {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = null;
    spyOn(console, 'error');

    spyOnProperty(window, 'external').and.returnValue( parameter );

    // Act
    const actual = windowManager.getDotNetMessageHandler();

    // Assert
    expect(actual).toBe(expected);
    expect(console.error).toHaveBeenCalledWith('External DotNetRequest message handler can\'t be found on window.');
  }

  static runNullJSMessageHandlerTest(parameter: any) {
    // Arrange
    const windowManager: WindowManagerService = new WindowManagerService();
    const expected = null;
    spyOn(console, 'error');

    spyOnProperty(window, 'external').and.returnValue( parameter );

    // Act
    const actual = windowManager.getJsMessageHandler();

    // Assert
    expect(actual).toBe(expected);
    expect(console.error).toHaveBeenCalledWith('External JSMessageHandler message handler can\'t be found on window.');
  }
}


class MessageHandlerMock implements MessageHandler {
    sendRequest(_: string): string {
      throw new Error('Method not implemented.');
    }
  }



