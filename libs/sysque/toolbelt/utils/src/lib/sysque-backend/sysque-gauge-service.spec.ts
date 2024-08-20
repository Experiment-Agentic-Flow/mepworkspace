/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysQueGaugeService } from './sysque-gauge-service';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { TestBed } from '@angular/core/testing';

describe('SysQueGaugeService', () => {
  let service: SysQueGaugeService;
  let messageHandler: DotNetRequestMessageService;

  beforeEach(() => {
    service = new SysQueGaugeService(messageHandler);
    TestBed.configureTestingModule({});
    messageHandler = TestBed.inject(DotNetRequestMessageService);
    service = TestBed.inject(SysQueGaugeService);
  });

  it('should create an instance of SysQueGaugeService', () => {
    expect(service).toBeTruthy();
  });

  it('should close the window', () => {
    const spy = jest.spyOn(messageHandler, 'sendRequestAsync');
    service.closeWindow();
    expect(spy).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });

  it('should rotate the SysQue connect', () => {
    const angle = '90';
    const spy = jest.spyOn(messageHandler, 'sendRequestAsync');
    service.rotateSysQueConnect(angle);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.RotateSysQueConnect, [angle]);
  });

  it('should initialize the SysQue gauge', () => {
    const spy = jest.spyOn(messageHandler, 'sendRequestAsync');
    service.initializeSysQueGauge();
    expect(spy).toHaveBeenCalledWith(GlobalConstants.InitializeSysQueGauge);
  });

  it('should retrieve the SysQue Connect fitting variables', async () => {
    const fittingVariables = ['variable1', 'variable2'];
    const spy = jest.spyOn(messageHandler, 'sendRequestAsync').mockResolvedValue(fittingVariables);
  
    const result = await service.getSysQueConnectFittingVariables();
  
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetSysQueConnectFittingVariables);
    expect(result).toEqual(fittingVariables);
  });
});