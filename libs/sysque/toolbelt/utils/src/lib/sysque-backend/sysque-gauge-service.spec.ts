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

    service = TestBed.inject(SysQueGaugeService);
  });

  it('should create an instance of SysQueGaugeService', () => {
    expect(service).toBeTruthy();
  });

  it('should close the window', () => {
    jest.spyOn(service.messageHandler, 'sendRequestAsync');
    service.closeWindow();
    expect(service.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });

  it('should rotate the SysQue connect', () => {
    const angle = '90';
    jest.spyOn(service.messageHandler, 'sendRequestAsync');
    service.rotateSysQueConnect(angle);
    expect(service.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.RotateSysQueConnect, [angle]);
  });

  it('should initialize the SysQue gauge', () => {
    jest.spyOn(service.messageHandler, 'sendRequestAsync');
    service.initializeSysQueGauge();
    expect(service.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.InitializeSysQueGauge);
  });

  it('should retrieve the SysQue Connect fitting variables', async () => {
    const fittingVariables = ['variable1', 'variable2'];
    jest.spyOn(service.messageHandler, 'sendRequestAsync').mockResolvedValue(fittingVariables);
  
    const result = await service.getSysQueConnectFittingVariables();
  
    expect(service.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.GetSysQueConnectFittingVariables);
    expect(result).toEqual(fittingVariables);
  });
});