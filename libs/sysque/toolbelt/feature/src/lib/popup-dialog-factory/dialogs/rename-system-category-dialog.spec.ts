/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { RenameSystemCategoryDialog } from './rename-system-category-dialog';
import { SystemOptions } from '../../models/system-options';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SysqueSystemCategoryOptionsComponent } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { GlobalConstants } from '../../constants/global-constants';

describe('RenameSystemCategoryDialog', () => {
  let renameSystemCategoryDialog: RenameSystemCategoryDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    renameSystemCategoryDialog = new RenameSystemCategoryDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of RenameSystemCategoryComponent', () => {
    renameSystemCategoryDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should set the correct data for RenameSystemCategory', () => {
    renameSystemCategoryDialog.create(sysquePopupConfig);
    const systemOptions = sysquePopupConfig.data as SystemOptions;
    expect(systemOptions.buttonLabel).toEqual('Apply');
  });

  it('should set the correct properties for SysquePopupConfig for Rename System', () => {
    renameSystemCategoryDialog.create(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(277);
    expect(sysquePopupConfig.componentTitle).toEqual('Rename System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });

  it('should set the correct properties for SysquePopupConfig for Rename Category', () => {
    renameSystemCategoryDialog.create(sysquePopupConfig, GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(223);
    expect(sysquePopupConfig.componentTitle).toEqual('Rename Category');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});
