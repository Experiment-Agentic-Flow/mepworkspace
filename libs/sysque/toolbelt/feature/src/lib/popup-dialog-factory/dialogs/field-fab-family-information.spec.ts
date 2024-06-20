/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FieldFabFamilyInformation } from '../../components/add-family-information/field-fab-family-information/field-fab-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { FieldFabFamilyInformationDialog } from './field-fab-family-information';

describe('AddFamilyInformationForImageDialog', () => {
  let dialog: FieldFabFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new FieldFabFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to AddFamilyInformationForImage', () => {
      expect(config.component).toBe(FieldFabFamilyInformation);
    });

    it('should set width to 1210', () => {
      expect(config.width).toBe(1280);
    });

    it('should set height to 915', () => {
      expect(config.height).toBe(815);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
