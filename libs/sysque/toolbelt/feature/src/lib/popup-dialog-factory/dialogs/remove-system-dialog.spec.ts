/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { RemoveSystemDialog } from './remove-system-dialog';
import { RemoveSystem } from '../../models/remove-system';
import { RemoveSystemComponent } from '../../remove-system/remove-system.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('RemoveSystemDialog', () => {
  let removeSystemDialog: RemoveSystemDialog;
  let sysquePopupConfig: SysquePopupConfig;
  beforeEach(() => {
    removeSystemDialog = new RemoveSystemDialog();    
    sysquePopupConfig = {} as SysquePopupConfig;
  });

it('should create an instance of RemoveSystemComponent', () => {
    removeSystemDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(RemoveSystemComponent);
  });

  it('should set the correct data for RemoveSystem', () => {
    removeSystemDialog.create(sysquePopupConfig);
    const removeSystem = sysquePopupConfig.data as RemoveSystem;
    expect(removeSystem.msgSystemName).toEqual('XYZ');
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    removeSystemDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(493);
    expect(sysquePopupConfig.height).toEqual(237);
    expect(sysquePopupConfig.componentTitle).toEqual('Remove System');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(true);
    expect(sysquePopupConfig.showCloseButton).toEqual(false);
  });
});