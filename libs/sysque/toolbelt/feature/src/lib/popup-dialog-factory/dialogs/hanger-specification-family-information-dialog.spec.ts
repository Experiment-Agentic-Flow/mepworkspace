/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HangerSpecificationFamilyInformation } from '../../components/add-family-information/hanger-specification-family-information/hanger-specification-family-information.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { HangerSpecificationFamilyInformationDialog } from './hanger-specification-family-information-dialog';

describe('HangerSpecificationFamilyInformationDialog', () => {
  let dialog: HangerSpecificationFamilyInformationDialog;
  let config: SysquePopupConfig;

  beforeEach(() => {
    dialog = new HangerSpecificationFamilyInformationDialog();
    config = new SysquePopupConfig();
  });

  it('should create', () => {
    expect(dialog).toBeTruthy();
  });

  describe('create', () => {
    beforeEach(() => {
      dialog.create(config);
    });

    it('should set component to HangerSpecificationFamilyInformation', () => {
      expect(config.component).toBe(HangerSpecificationFamilyInformation);
    });

    it('should set width to 1210', () => {
      expect(config.width).toBe(750);
    });

    it('should set height to 915', () => {
      expect(config.height).toBe(685);
    });

    it('should set componentTitle to an empty string', () => {
      expect(config.componentTitle).toBe('');
    });
  });
});
