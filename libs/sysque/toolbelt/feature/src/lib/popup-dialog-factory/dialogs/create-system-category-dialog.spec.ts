/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CreateSystemCategoryDialog } from './create-system-category-dialog';
import { SystemOptions } from '../../models/system-options';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SysqueSystemCategoryOptionsComponent } from '../../sysque-system-category-options/sysque-system-category-options.component';

describe('CreateSystemCategoryDialog', () => {
  let createSystemCategoryDialog: CreateSystemCategoryDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    createSystemCategoryDialog = new CreateSystemCategoryDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of CreateSystemComponent', () => {
    createSystemCategoryDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should set the correct data for CreateSystem', () => {
    createSystemCategoryDialog.create(sysquePopupConfig);
    const systemOptions = sysquePopupConfig.data as SystemOptions;
    expect(systemOptions.buttonLabel).toEqual('Create');
  });

  it('should set the correct properties for SysquePopupConfig for System', () => {
    createSystemCategoryDialog.create(sysquePopupConfig, 'Create System');
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(277);
    expect(sysquePopupConfig.componentTitle).toEqual('Create System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });

  it('should set the correct properties for SysquePopupConfig for Category', () => {
    createSystemCategoryDialog.create(sysquePopupConfig, 'Create Category');
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(223);
    expect(sysquePopupConfig.componentTitle).toEqual('Create Category');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});
