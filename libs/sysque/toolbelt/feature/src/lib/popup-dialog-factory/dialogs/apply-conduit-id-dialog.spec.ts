/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyConduitIdDialog } from './apply-conduit-id-dialog';
import { ApplyIdComponent } from '../../components/detailing/apply-id/apply-id.component';
import { ApplyIdInfo } from '../../models/apply-id-model';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('ApplyConduitIdDialog', () => {
  let applyConduitIdDialog: ApplyConduitIdDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    applyConduitIdDialog = new ApplyConduitIdDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of ApplyIdComponent', () => {
    applyConduitIdDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should set the correct data for ApplyIdInfo', () => {
    applyConduitIdDialog.create(sysquePopupConfig);
    const applyIdInfo = sysquePopupConfig.data as ApplyIdInfo;
    expect(applyIdInfo.textId).toEqual('Conduit ID');
    expect(applyIdInfo.buttonName).toEqual('Apply');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    applyConduitIdDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(320);
    expect(sysquePopupConfig.height).toEqual(208);
    expect(sysquePopupConfig.componentTitle).toEqual('Apply Conduit ID');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});