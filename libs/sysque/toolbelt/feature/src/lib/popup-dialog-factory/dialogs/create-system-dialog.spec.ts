/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CreateSystemDialog } from './create-system-dialog';
import { SystemOptions } from '../../models/system-options';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SysqueSystemCategoryOptionsComponent } from '../../sysque-system-options/sysque-system-category-options.component';

describe('CreateSystemDialog', () => {
  let createSystemDialog: CreateSystemDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    createSystemDialog = new CreateSystemDialog();    
    sysquePopupConfig = {} as SysquePopupConfig;
  });

it('should create an instance of CreateSystemComponent', () => {
    createSystemDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should set the correct data for CreateSystem', () => {
    createSystemDialog.create(sysquePopupConfig);
    const systemOptions = sysquePopupConfig.data as SystemOptions;
    expect(systemOptions.buttonLabel).toEqual('Create');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    createSystemDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(493);
    expect(sysquePopupConfig.height).toEqual(295);
    expect(sysquePopupConfig.componentTitle).toEqual('Create System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});