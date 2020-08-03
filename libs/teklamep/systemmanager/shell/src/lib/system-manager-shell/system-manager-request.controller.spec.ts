/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';

class DotNetRequestMessageServiceMock {
  public sendRequest(message: string) {
    return 'test';
  }
}

describe('SystemManagerRequestController', () => {
  let controller: SystemManagerRequestController;

  beforeEach(() => {
    controller = TestBed.configureTestingModule({
      providers: [
        { provide: DotNetRequestMessageService, useClass: DotNetRequestMessageServiceMock },
        SystemManagerRequestController
      ]
    }).get(SystemManagerRequestController);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(controller).toBeTruthy();
  });

  it('getSystemProperties test', () => {
    const getSystemPropertiesSpy = spyOn((controller as any).messageHandler, 'sendRequest');

    const systemPropertiesJson = controller.getSystemProperties();

    console.log(systemPropertiesJson);

    //expect(systemPropertiesJson).toEqual('test');
    expect(getSystemPropertiesSpy).toHaveBeenCalledTimes(1);
  });
});
