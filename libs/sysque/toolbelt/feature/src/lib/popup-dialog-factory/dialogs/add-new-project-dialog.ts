/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddNewSpecificationComponent } from "../../components/add-new-specification/add-new-specification.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class AddNewProjectDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = AddNewSpecificationComponent;
        sysquePopupConfig.data = null;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 520;
        sysquePopupConfig.height = 230;
        sysquePopupConfig.componentTitle = "Add Project";
    }
}