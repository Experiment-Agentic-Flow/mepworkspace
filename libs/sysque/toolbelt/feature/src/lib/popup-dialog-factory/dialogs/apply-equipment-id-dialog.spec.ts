/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyEquipmentIdDialog } from './apply-equipment-id-dialog';
import { ApplyIdComponent } from '../../components/detailing/apply-id/apply-id.component';
import { ApplyIdInfo } from '../../models/apply-id-model';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('ApplyEquipmentIdDialog', () => {
  let applyEquipmentIdDialog: ApplyEquipmentIdDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    applyEquipmentIdDialog = new ApplyEquipmentIdDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of ApplyIdComponent', () => {
    applyEquipmentIdDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should set the correct data for ApplyIdInfo', () => {
    applyEquipmentIdDialog.create(sysquePopupConfig);
    const applyIdInfo = sysquePopupConfig.data as ApplyIdInfo;
    expect(applyIdInfo.textId).toEqual('Equipment / Device ID');
    expect(applyIdInfo.buttonName).toEqual('Apply');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    applyEquipmentIdDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(320);
    expect(sysquePopupConfig.height).toEqual(238);
    expect(sysquePopupConfig.componentTitle).toEqual('Apply Equipment / Device ID');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});