/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */


import { AddFamilyInformationWithDiagram } from "../../components/add-family-information-with-diagram/add-family-information-with-diagram.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class AddFamilyInformationWithDiagramDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = AddFamilyInformationWithDiagram;
       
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