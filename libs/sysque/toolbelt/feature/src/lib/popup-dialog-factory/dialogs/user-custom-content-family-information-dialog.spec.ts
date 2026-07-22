/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { UserCustomContentFamilyInformation } from '../../components/add-family-information/user-custom-content-family-information/user-custom-content-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { UserCustomContentFamilyInformationDialog } from './user-custom-content-family-information-dialog';

describe('UserCustomContentFamilyInformationDialog', () => {
  let dialog: UserCustomContentFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new UserCustomContentFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to UserCustomContentFamilyInformationDialog', () => {
      expect(config.component).toBe(UserCustomContentFamilyInformation);
    });

    it('should set width to 1280', () => {
      expect(config.width).toBe(1080);
    });

    it('should set height to 765', () => {
      expect(config.height).toBe(815);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
