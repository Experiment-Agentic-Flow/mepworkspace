/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImportScheduleDialog } from './import-schedule-dialog';
import { ImportScheduleComponent } from '../../components/tools/import-schedule/import-schedule.component';
import { ImportScheduleInfo } from '../../models/import-schedule-model';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('ImportScheduleDialog', () => {
  let importScheduleDialog: ImportScheduleDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    importScheduleDialog = new ImportScheduleDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of ImportScheduleComponent', () => {
    importScheduleDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ImportScheduleComponent);
  });

  it('should set the correct data for ImportScheduleInfo', () => {
    importScheduleDialog.create(sysquePopupConfig);
    const importScheduleInfo = sysquePopupConfig.data as ImportScheduleInfo;
    expect(importScheduleInfo.scheduleName).toEqual('Schedule name');
    expect(importScheduleInfo.buttonName).toEqual('Import');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    importScheduleDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(493);
    expect(sysquePopupConfig.height).toEqual(298);
    expect(sysquePopupConfig.componentTitle).toEqual('Import Schedule');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});