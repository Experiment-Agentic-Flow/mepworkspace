/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { JunctionBoxFamilyInformation } from '../../components/add-family-information/junction-box-family-information/junction-box-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { JunctionBoxFamilyInformationDialog } from './junction-box-family-information-dialog';

describe('JunctionBoxFamilyInformationDialog', () => {
  let dialog: JunctionBoxFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new JunctionBoxFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to JunctionBoxFamilyInformation', () => {
      expect(config.component).toBe(JunctionBoxFamilyInformation);
    });

    it('should set width to 1080', () => {
      expect(config.width).toBe(1080);
    });

    it('should set height to 815', () => {
      expect(config.height).toBe(815);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
