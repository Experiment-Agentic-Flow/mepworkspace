/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class DotNetRequestMessageServiceMock {
  public sendRequest(message: string) {
    return 'test';
  }
}

export class ReceiveMessageHandlerMock {
  public registerController(controller: any) {}
}

export class SystemManagerRequestControllerMock {
  public getSystemProperties() {}

  public getSelectedDicipline() {}

  public getAccessToken() {}

  public getConsent() {}

  public closeWindow(output: string) {}
}
