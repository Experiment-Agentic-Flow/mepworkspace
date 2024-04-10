/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */


import { FieldFabFamilyInformation } from "../../components/add-family-information/field-fab-family-information/field-fab-family-information.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class FieldFabFamilyInformationDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = FieldFabFamilyInformation;
       
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 1210;
        sysquePopupConfig.height = 915;
        sysquePopupConfig.componentTitle = "";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
        sysquePopupConfig.visible = true;
    }

}