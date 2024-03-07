/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CircuitParameterContainerComponent } from "../../../../../feature/src/lib/components/circuit-parameter-container/circuit-parameter-container.component";
import { SpecificationSettingsInfo } from "../../models/specification-settings";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class SpecificationSettingsDialog implements PopupDialog {

    create(sysquePopupConfig: SysquePopupConfig): any {
        if (sysquePopupConfig != null && sysquePopupConfig != undefined) {
            sysquePopupConfig.component = CircuitParameterContainerComponent;
            sysquePopupConfig.data = new SpecificationSettingsInfo();
            sysquePopupConfig.dragEnabled = true;
            sysquePopupConfig.visible = true;
            sysquePopupConfig.width = 1530;
            sysquePopupConfig.height = 980;
            sysquePopupConfig.componentTitle = "Specification Settings";
            sysquePopupConfig.hideOnOutsideClick = false;
            sysquePopupConfig.showCloseButton = true;
        }
    }
}