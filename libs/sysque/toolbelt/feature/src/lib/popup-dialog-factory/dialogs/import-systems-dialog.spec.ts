/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ImportSystemsDialog } from './import-systems-dialog';
import { ImportSystemsComponent } from '../../components/import-systems/import-systems.component';
import { GlobalConstants } from '../../constants/global-constants';

describe('ImportSystemsDialog', () => {
  let importSystemsDialog: ImportSystemsDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    importSystemsDialog = new ImportSystemsDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of import systems dialog', () => {
    importSystemsDialog.create(sysquePopupConfig);

    expect(sysquePopupConfig.component).toEqual(ImportSystemsComponent);
    expect(sysquePopupConfig.data).toBeNull();
    expect(sysquePopupConfig.height).toEqual(700);
    expect(sysquePopupConfig.width).toEqual(780);
    expect(sysquePopupConfig.componentTitle).toEqual(GlobalConstants.ImportSystemTitle);
  });
});
