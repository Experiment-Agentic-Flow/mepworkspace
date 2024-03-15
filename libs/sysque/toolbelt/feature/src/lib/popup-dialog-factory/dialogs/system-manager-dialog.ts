/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */


import { SystemManagerComponent } from "../../components/system-manager/system-manager.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class SystemManagerDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = SystemManagerComponent;
       
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 875;
        sysquePopupConfig.height = 920;
        sysquePopupConfig.componentTitle = "";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
        sysquePopupConfig.visible = true;
    }

}