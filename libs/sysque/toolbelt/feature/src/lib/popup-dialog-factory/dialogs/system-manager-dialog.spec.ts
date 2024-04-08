/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemManagerComponent } from '../../components/system-manager/system-manager.component';
import { GlobalConstants } from '../../constants/global-constants';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SystemManagerInfo } from '../../models/system-manager-model';
import { SystemManagerDialog } from './system-manager-dialog';

describe('SystemManagerDialog', () => {
  let dialog: SystemManagerDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new SystemManagerDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should create an instance of SystemManagerComponent', () => {
      expect(config.component).toBe(SystemManagerComponent);
    });

    it('should set the correct data for SystemManagerInfo', () => {
      dialog.create(config);
      const systemManagerInfo = config.data as SystemManagerInfo;
      expect(systemManagerInfo.importButton).toEqual(GlobalConstants.ImportButton);
      expect(systemManagerInfo.columnsName).toEqual(GlobalConstants.ColumnsName);
      expect(systemManagerInfo.addButton).toEqual(GlobalConstants.AddSystemButton);
      expect(systemManagerInfo.exportButton).toEqual(GlobalConstants.ExportButton);
      expect(systemManagerInfo.cancelRequestButton).toEqual(GlobalConstants.CancelRequestButton);
    });

    it('should set the correct properties for SysquePopupConfig', () => {
      dialog.create(config);
      expect(config.dragEnabled).toEqual(true);
      expect(config.visible).toEqual(true);
      expect(config.width).toEqual(900);
      expect(config.height).toEqual(750);
      expect(config.componentTitle).toEqual(GlobalConstants.SYSTEM_MANAGER_DIALOG);
      expect(config.hideOnOutsideClick).toEqual(false);
      expect(config.showCloseButton).toEqual(true);
    });
  });
});
