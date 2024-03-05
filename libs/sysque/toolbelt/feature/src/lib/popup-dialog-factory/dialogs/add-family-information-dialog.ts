/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */


import { AddFamilyInformation } from "../../components/add-family-information/add-family-information.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class AddFamilyInformationDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = AddFamilyInformation;
       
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