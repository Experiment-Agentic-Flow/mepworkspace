/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysQueGaugeService } from './sysque-gauge-service';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ImageDescriptionType } from "../../../../../shared/ui/src/lib/enums/image-description-type";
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

  it('should apply the gauge value', async () => {
    const expectedItems: Item[] = [{
        descriptionInstance: '',
        descriptionType: '',
        id: '',
        isDefault: false,
        defaultFor: '',
        displayPosition: '',
        position: '',
        image: '',
        isDisabled: false,
        tooltipItems: [],
        specId: '',
        fullPath: '',
        name: '',
        fittingType: '',
        connectors: '',
        shape: '',
        lengthTooltip: '',
        manufacturer: '',
        sizeRange: '',
        serviceType: '',
        serviceTypeColor: '',
        bendRadius: '',
        leadLength: '',
        angle: '',
        category: '',
        unit: '',
        spacing: '',
        distFromFittings: '',
        distFromCouplings: '',
        distFromBeam: '',
        diameter: '',
        centerRadius: '',
        depth: '',
        width: '',
        height: '',
        errorRodLength: '',
        errorHangerColor: '',
        rodDiameter: '',
        noOverride: false,
        itemType: '',
        isEditViewSettings: false,
        isHanger: '',
        isSysQueConnectOn: false,
        offsetType: '',
        bendType: '',
        imageDescriptionType:ImageDescriptionType.INN,
        itemPath: ''
    }];
    jest.spyOn(service.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(expectedItems));

    const result = await service.applyGaugeValue();

    expect(result).toEqual(expectedItems);
    expect(service.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.ApplyGaugeValue);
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
});