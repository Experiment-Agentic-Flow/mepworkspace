/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImportScheduleComponent } from '../components/tools/import-schedule/import-schedule.component';
import { AboutDialogComponent } from '../components/workspace/about-dialog/about-dialog.component';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { AboutDialogCreator, ImportScheduleDialogCreator, PopupDialogCreator } from './popup-dialog.creator';


describe('PopupDialogCreator', () => {
  let aboutDialogCreator: PopupDialogCreator;
  let importScheduleDialogCreator: PopupDialogCreator;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    aboutDialogCreator = new AboutDialogCreator();
    importScheduleDialogCreator = new ImportScheduleDialogCreator();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of AboutDialog', () => {
    aboutDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(AboutDialogComponent);
  });

  it('should create an instance of ImportScheduleDialog', () => {
    importScheduleDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ImportScheduleComponent);
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    aboutDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(700);
    expect(sysquePopupConfig.height).toEqual(700);
    expect(sysquePopupConfig.componentTitle).toEqual('SysQue Electrical');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});