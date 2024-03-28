/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemManagerComponent } from '../../components/system-manager/system-manager.component';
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
      expect(systemManagerInfo.importButton).toEqual('Import System(s)');
      expect(systemManagerInfo.columnsName).toEqual(['Order', 'Visible', 'Description']);
      expect(systemManagerInfo.addButton).toEqual('Add System');
      expect(systemManagerInfo.exportButton).toEqual('Export System(s)');
      expect(systemManagerInfo.cancelRequestButton).toEqual('Cancel Request');
    });

    it('should set the correct properties for SysquePopupConfig', () => {
      dialog.create(config);
      expect(config.dragEnabled).toEqual(true);
      expect(config.visible).toEqual(true);
      expect(config.width).toEqual(900);
      expect(config.height).toEqual(750);
      expect(config.componentTitle).toEqual('System Manager');
      expect(config.hideOnOutsideClick).toEqual(false);
      expect(config.showCloseButton).toEqual(true);
    });
  });
});
