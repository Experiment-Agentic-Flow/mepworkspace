/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DeleteSystemCategoryDialog } from './delete-system-category-dialog';
import { DeleteSystemCategory } from '../../models/delete-system-category';
import { DeleteSystemCategoryComponent } from '../../delete-system-category/delete-system-category.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('DeleteSysteCategorymDialog', () => {
  let deleteSystemCategoryDialog: DeleteSystemCategoryDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    deleteSystemCategoryDialog = new DeleteSystemCategoryDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of DeleteSystemComponent', () => {
    deleteSystemCategoryDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(DeleteSystemCategoryComponent);
  });

  it('should set the correct data for DeleteSystemOrCategory', () => {
    deleteSystemCategoryDialog.create(sysquePopupConfig, 'Delete System');
    const deleteSystemCategory = sysquePopupConfig.data as DeleteSystemCategory;
    expect(deleteSystemCategory.msgSystemCategorymName).toEqual('XYZ');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    deleteSystemCategoryDialog.create(sysquePopupConfig, 'Delete System');
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(505);
    expect(sysquePopupConfig.height).toEqual(210);
    expect(sysquePopupConfig.componentTitle).toEqual('Delete System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(true);
    expect(sysquePopupConfig.showCloseButton).toEqual(false);
  });
});
