/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ConfigurationLocationDialog } from './configuration-location-dialog';
import { ConfigurationLocationComponent } from '../../components/workspace/configuration-location/configuration-location.component';
import { ConfigurationLocationInfo } from '../../models/configuration-location-model';
import { GlobalConstants } from '../../constants/global-constants';

describe('ConfigurationLocationDialog', () => {
  let configurationLocationDialog: ConfigurationLocationDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    configurationLocationDialog = new ConfigurationLocationDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of ConfigurationLocationComponent', () => {
    configurationLocationDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ConfigurationLocationComponent);
  });

  it('should set the correct data for ConfigurationLocationInfo', () => {
    configurationLocationDialog.create(sysquePopupConfig);
    const configurationLocationInfo = sysquePopupConfig.data as ConfigurationLocationInfo;
    expect(configurationLocationInfo.pathLabel).toEqual(GlobalConstants.PathLabel);
    expect(configurationLocationInfo.applyName).toEqual(GlobalConstants.ApplyButton);
    expect(configurationLocationInfo.revertName).toEqual(GlobalConstants.RevertButton);
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    configurationLocationDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(493);
    expect(sysquePopupConfig.height).toEqual(282);
    expect(sysquePopupConfig.componentTitle).toEqual(GlobalConstants.ConfigurationLocationDialogName);
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});