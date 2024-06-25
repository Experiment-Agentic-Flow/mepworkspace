/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HandAndMachineBendFamilyInformation } from '../../components/add-family-information/hand-and-machine-bend-family-information/hand-and-machine-bend-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { HandAndMachineBendFamilyInformationDialog } from './hand-and-machine-bend-family-information-dialog';

describe('AddFamilyInformationForImageDialog', () => {
  let dialog: HandAndMachineBendFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new HandAndMachineBendFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to HandAndMachineBendFamilyInformation', () => {
      expect(config.component).toBe(HandAndMachineBendFamilyInformation);
    });

    it('should set width to 1210', () => {
      expect(config.width).toBe(1280);
    });

    it('should set height to 915', () => {
      expect(config.height).toBe(765);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
