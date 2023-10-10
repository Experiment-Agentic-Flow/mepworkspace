/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AboutDialog } from './about-dialog';
import { AboutDialogComponent } from '../../components/workspace/about-dialog/about-dialog.component';
import { AboutInfo } from '../../models/about-info';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('AboutDialog', () => {
  let aboutDialog: AboutDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    aboutDialog = new AboutDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of AboutDialogComponent', () => {
    aboutDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(AboutDialogComponent);
  });

  it('should set the correct data for AboutInfo', () => {
    aboutDialog.create(sysquePopupConfig);
    const aboutInfo = sysquePopupConfig.data as AboutInfo;
    expect(aboutInfo.companyName).toEqual('Trimble Inc');
    expect(aboutInfo.productName).toEqual('SysQue Electrical');
    expect(aboutInfo.version).toEqual('1.0.2');
    expect(aboutInfo.useremail).toEqual('dummyuser@trimble.com');
    expect(aboutInfo.copyrights).toEqual(
      '© Copyright 2023, Trimble Inc.'
    );
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    aboutDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(700);
    expect(sysquePopupConfig.height).toEqual(700);
    expect(sysquePopupConfig.componentTitle).toEqual('SysQue Electrical');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});