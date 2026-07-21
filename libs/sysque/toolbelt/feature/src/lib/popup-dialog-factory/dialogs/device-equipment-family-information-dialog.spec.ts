/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DeviceEquipmentFamilyInformation } from '../../components/add-family-information/device-equipment-family-information/device-equipment-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { DeviceEquipmentFamilyInformationDialog } from './device-equipment-family-information-dialog';

describe('DeviceEquipmentFamilyInformationDialog', () => {
  let dialog: DeviceEquipmentFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new DeviceEquipmentFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to AddFamilyInformation', () => {
      expect(config.component).toBe(DeviceEquipmentFamilyInformation);
    });

    it('should set width to 1080', () => {
      expect(config.width).toBe(1080);
    });

    it('should set height to 915', () => {
      expect(config.height).toBe(650);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
