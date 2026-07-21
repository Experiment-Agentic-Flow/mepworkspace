/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FittingPrioritizationDialog } from './fitting-prioritization-dialog';
import { FittingPrioritizationComponent } from '../../components/fitting-prioritization/fitting-prioritization.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { GlobalConstants } from '../../constants/global-constants';

describe('FittingPrioritizationDialog', () => {
  let importScheduleDialog: FittingPrioritizationDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    importScheduleDialog = new FittingPrioritizationDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of FittingPrioritizationComponent', () => {
    importScheduleDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(FittingPrioritizationComponent);
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    importScheduleDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.width).toEqual(450);
    expect(sysquePopupConfig.height).toEqual(712);
    expect(sysquePopupConfig.componentTitle).toEqual(GlobalConstants.FittingPrioritizationTitle);
  });
});
