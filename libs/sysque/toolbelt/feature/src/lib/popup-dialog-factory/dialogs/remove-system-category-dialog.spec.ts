/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { RemoveSystemCategoryDialog } from './remove-system-category-dialog';
import { RemoveSystem } from '../../models/remove-system';
import { RemoveSystemCategoryComponent } from '../../remove-system-category/remove-system-category.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('RemoveSysteCategorymDialog', () => {
  let removeSystemCategoryDialog: RemoveSystemCategoryDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    removeSystemCategoryDialog = new RemoveSystemCategoryDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of RemoveSystemComponent', () => {
    removeSystemCategoryDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(RemoveSystemCategoryComponent);
  });

  it('should set the correct data for RemoveSystem', () => {
    removeSystemCategoryDialog.create(sysquePopupConfig, 'Remove System');
    const removeSystem = sysquePopupConfig.data as RemoveSystem;
    expect(removeSystem.msgSystemName).toEqual('XYZ');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    removeSystemCategoryDialog.create(sysquePopupConfig, 'Remove System');
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(220);
    expect(sysquePopupConfig.componentTitle).toEqual('Remove System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(true);
    expect(sysquePopupConfig.showCloseButton).toEqual(false);
  });
});
