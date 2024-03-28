/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemManagerComponent } from '../../components/system-manager/system-manager.component';
import { GlobalConstants } from '../../constants/global-constants';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SystemManagerInfo } from '../../models/system-manager-model';
import { PopupDialog } from '../popup-dialog.interface';

export class SystemManagerDialog implements PopupDialog {
  create(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = SystemManagerComponent;
    sysquePopupConfig.data = new SystemManagerInfo();
    (sysquePopupConfig.data as SystemManagerInfo).importButton = 'Import System(s)';
    (sysquePopupConfig.data as SystemManagerInfo).columnsName = ['Order', 'Visible', 'Description'];
    (sysquePopupConfig.data as SystemManagerInfo).addButton = 'Add System';
    (sysquePopupConfig.data as SystemManagerInfo).exportButton = 'Export System(s)';
    (sysquePopupConfig.data as SystemManagerInfo).cancelRequestButton = 'Cancel Request';
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 900;
    sysquePopupConfig.height = 750;
    sysquePopupConfig.componentTitle = GlobalConstants.SYSTEM_MANAGER_DIALOG;
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
    sysquePopupConfig.visible = true;
  }
}
