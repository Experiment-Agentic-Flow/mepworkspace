/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';
import { DotNetRequestMessageServiceMock } from './system-manager.controllers.mocks';

describe('SystemManagerRequestController', () => {
  let controller: SystemManagerRequestController;

  beforeEach(() => {
    controller = TestBed.configureTestingModule({
      providers: [
        { provide: DotNetRequestMessageService, useClass: DotNetRequestMessageServiceMock },
        SystemManagerRequestController,
      ],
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

  it('getAccessToken test', () => {
    const getAccessTokenSpy = spyOn((controller as any).messageHandler, 'sendRequest');

    controller.getAccessToken();

    expect(getAccessTokenSpy).toHaveBeenCalledTimes(1);
    expect(getAccessTokenSpy).toHaveBeenCalledWith('getAccessToken');
  });

  it('getConsent test', () => {
    const getConsentSpy = spyOn((controller as any).messageHandler, 'sendRequest');

    controller.getConsent();

    expect(getConsentSpy).toHaveBeenCalledTimes(1);
    expect(getConsentSpy).toHaveBeenCalledWith('getConsent');
  });

  it('closeWindow test', () => {
    const getSelectedDiciplineSpy = spyOn((controller as any).messageHandler, 'sendRequest');

    controller.closeWindow('test');

    expect(getSelectedDiciplineSpy).toHaveBeenCalledTimes(1);
    expect(getSelectedDiciplineSpy).toHaveBeenCalledWith('closeWindow', ['test']);
  });
});
