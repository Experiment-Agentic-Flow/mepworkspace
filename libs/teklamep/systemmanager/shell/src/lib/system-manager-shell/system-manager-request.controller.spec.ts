/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';
import { DotNetRequestMessageServiceMock } from './system-manager.controllers.mocks';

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

    controller.getSystemProperties();

    expect(getSystemPropertiesSpy).toHaveBeenCalledTimes(1);
    expect(getSystemPropertiesSpy).toHaveBeenCalledWith('getSystemProperties');
  });

  it('getSelectedDicipline test', () => {
    const getSelectedDiciplineSpy = spyOn((controller as any).messageHandler, 'sendRequest');

    controller.getSelectedDicipline();

    expect(getSelectedDiciplineSpy).toHaveBeenCalledTimes(1);
    expect(getSelectedDiciplineSpy).toHaveBeenCalledWith('getSelectedDiscipline');
  });
});
