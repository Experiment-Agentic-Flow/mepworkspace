/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DuplicateSystemCategoryDialog } from './duplicate-system-dialog';
import { SystemOptions } from '../../models/system-options';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SysqueSystemCategoryOptionsComponent } from '../../sysque-system-category-options/sysque-system-category-options.component';

describe('DuplicateSystemCategoryDialog', () => {
  let createSystemCategoryDialog: DuplicateSystemCategoryDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    createSystemCategoryDialog = new DuplicateSystemCategoryDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of DuplicateSystemComponent', () => {
    createSystemCategoryDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should set the correct data for DuplicateSystem', () => {
    createSystemCategoryDialog.create(sysquePopupConfig);
    const systemOptions = sysquePopupConfig.data as SystemOptions;
    expect(systemOptions.buttonLabel).toEqual('Duplicate');
  });

  it('should set the correct properties for SysquePopupConfig for System', () => {
    createSystemCategoryDialog.create(sysquePopupConfig, 'Duplicate System');
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(240);
    expect(sysquePopupConfig.componentTitle).toEqual('Duplicate System');
  });
});
