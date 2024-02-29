/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddNewSpecificationComponent } from "../../components/sysque-add-new-specification/add-new-specification.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class AddNewProjectDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = AddNewSpecificationComponent;
        sysquePopupConfig.data = null;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 360;
        sysquePopupConfig.height = 214;
        sysquePopupConfig.componentTitle = "Add Project";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
    }
}