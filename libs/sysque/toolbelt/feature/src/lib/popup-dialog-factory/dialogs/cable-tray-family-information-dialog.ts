/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */


import { CableTrayFamilyInformation } from "../../components/add-family-information/cable-tray-family-information/cable-tray-family-information.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class CableTrayFamilyInformationDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = CableTrayFamilyInformation;
       
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 1080;
        sysquePopupConfig.height = 915;
        sysquePopupConfig.componentTitle = "";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
        sysquePopupConfig.visible = true;
    }

}