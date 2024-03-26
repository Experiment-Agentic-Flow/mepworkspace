/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { RenameSystemDialog } from './rename-system-dialog';
import { SystemOptions } from '../../models/system-options';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SysqueSystemCategoryOptionsComponent } from '../../sysque-system-options/sysque-system-category-options.component';

describe('CreateSystemDialog', () => {
  let renameSystemDialog: RenameSystemDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    renameSystemDialog = new RenameSystemDialog();    
    sysquePopupConfig = {} as SysquePopupConfig;
  });

it('should create an instance of CreateSystemComponent', () => {
    renameSystemDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should set the correct data for CreateSystem', () => {
    renameSystemDialog.create(sysquePopupConfig);
    const systemOptions = sysquePopupConfig.data as SystemOptions;
    expect(systemOptions.buttonLabel).toEqual('Apply');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    renameSystemDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(493);
    expect(sysquePopupConfig.height).toEqual(301);
    expect(sysquePopupConfig.componentTitle).toEqual('Rename System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});