/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImportScheduleDialog } from './import-schedule-dialog';
import { ImportScheduleComponent } from '../../components/tools/import-schedule/import-schedule.component';
import { ImportScheduleInfo } from '../../models/import-schedule-model';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { GlobalConstants } from '../../constants/global-constants';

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
    expect(importScheduleInfo.scheduleName).toEqual(GlobalConstants.ScheduleButton);
    expect(importScheduleInfo.buttonName).toEqual(GlobalConstants.ImportScheduleButton);
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    importScheduleDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(493);
    expect(sysquePopupConfig.height).toEqual(282);
    expect(sysquePopupConfig.componentTitle).toEqual(GlobalConstants.IMPORT_SCHEDULE_NAME_DIALOG);
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});