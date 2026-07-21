/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { KickHandAndMachineBendFamilyInformation } from '../../components/add-family-information/kick-hand-and-machine-bend-family-information/kick-hand-and-machine-bend-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { KickHandAndMachineBendFamilyInformationDialog } from './kick-hand-and-machine-bend-family-information-dialog';

describe('KickHandAndMachineBendFamilyInformationDialog', () => {
  let dialog: KickHandAndMachineBendFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new KickHandAndMachineBendFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to KickHandAndMachineBendFamilyInformation', () => {
      expect(config.component).toBe(KickHandAndMachineBendFamilyInformation);
    });

    it('should set width to 1280', () => {
      expect(config.width).toBe(1280);
    });

    it('should set height to 765', () => {
      expect(config.height).toBe(765);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
