/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ConduitFamilyInformation } from '../../components/add-family-information/conduit-family-information/conduit-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ConduitFamilyInformationDialog } from './conduit-family-information-dialog';

describe('AddFamilyInformationDialog', () => {
  let dialog: ConduitFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new ConduitFamilyInformationDialog();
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
      expect(config.component).toBe(ConduitFamilyInformation);
    });

    it('should set width to 1080', () => {
      expect(config.width).toBe(1080);
    });

    it('should set height to 915', () => {
      expect(config.height).toBe(815);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
